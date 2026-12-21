import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { VoteCounts, VoteStore } from "./types";

type FileShape = Record<string, VoteCounts & { voters?: string[] }>;

/**
 * Local development adapter: aggregates counts in a JSON file.
 * Persists across reloads and restarts on one machine. NOT production storage:
 * serverless filesystems are ephemeral. The factory refuses it in production.
 */
export function createFileVoteStore(filePath: string): VoteStore {
  let queue: Promise<unknown> = Promise.resolve();

  async function read(): Promise<FileShape> {
    try {
      return JSON.parse(await readFile(filePath, "utf8")) as FileShape;
    } catch {
      return {};
    }
  }

  async function write(data: FileShape) {
    await mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(data, null, 2));
    await rename(tmp, filePath);
  }

  return {
    kind: "file",
    async getCounts(caseId) {
      const data = await read();
      return { yes: data[caseId]?.yes ?? 0, skip: data[caseId]?.skip ?? 0 };
    },
    addVote(caseId, choice, voterHash) {
      // Serialize writes within the process so concurrent votes aren't lost.
      const run = queue.then(async (): Promise<"counted" | "duplicate"> => {
        const data = await read();
        const current = data[caseId] ?? { yes: 0, skip: 0, voters: [] };
        const voters = current.voters ?? [];
        if (voterHash && voters.includes(voterHash)) return "duplicate";
        current[choice] += 1;
        if (voterHash) voters.push(voterHash);
        data[caseId] = { ...current, voters };
        await write(data);
        return "counted";
      });
      queue = run.catch(() => undefined);
      return run;
    },
  };
}
