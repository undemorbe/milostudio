import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createRateLimiter } from "@/lib/rate-limit/memory";
import { createFileVoteStore } from "@/lib/votes/file-store";
import { summarize } from "@/lib/votes/types";
import { checkArchiveCode } from "@/data/archive";

describe("rate limiter", () => {
  it("allows up to the limit inside the window, then blocks, then recovers", () => {
    let now = 0;
    const rl = createRateLimiter({ limit: 2, windowMs: 1000, now: () => now });
    expect(rl.check("ip").ok).toBe(true);
    expect(rl.check("ip").ok).toBe(true);
    expect(rl.check("ip").ok).toBe(false);
    expect(rl.check("other").ok).toBe(true);
    now = 1001;
    expect(rl.check("ip").ok).toBe(true);
  });
});

describe("file vote store", () => {
  let dir = "";
  afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

  it("starts empty and persists counts across instances", async () => {
    dir = mkdtempSync(path.join(tmpdir(), "votes-"));
    const file = path.join(dir, "votes.json");
    const a = createFileVoteStore(file);
    expect(await a.getCounts("c1")).toEqual({ yes: 0, skip: 0 });
    await a.addVote("c1", "yes", null);
    await a.addVote("c1", "skip", null);
    await a.addVote("c1", "yes", null);
    await a.addVote("c2", "yes", null);
    const b = createFileVoteStore(file);
    expect(await b.getCounts("c1")).toEqual({ yes: 2, skip: 1 });
    expect(await b.getCounts("c2")).toEqual({ yes: 1, skip: 0 });
  });

  it("reports duplicates for the same voter hash on the same case", async () => {
    dir = mkdtempSync(path.join(tmpdir(), "votes-"));
    const s = createFileVoteStore(path.join(dir, "votes.json"));
    expect(await s.addVote("c1", "yes", "h1")).toBe("counted");
    expect(await s.addVote("c1", "skip", "h1")).toBe("duplicate");
    expect(await s.addVote("c2", "yes", "h1")).toBe("counted");
    expect(await s.getCounts("c1")).toEqual({ yes: 1, skip: 0 });
  });
});

describe("summarize", () => {
  it("computes totals and rounded percentages, zero-safe", () => {
    expect(summarize({ yes: 0, skip: 0 })).toEqual({ yes: 0, skip: 0, total: 0, yesPct: 0, skipPct: 0 });
    expect(summarize({ yes: 2, skip: 1 })).toEqual({ yes: 2, skip: 1, total: 3, yesPct: 67, skipPct: 33 });
  });
});

describe("archive", () => {
  it("denies every code in MVP mode", () => {
    expect(checkArchiveCode("0000")).toBe(false);
    expect(checkArchiveCode("12a4")).toBe(false);
  });
});
