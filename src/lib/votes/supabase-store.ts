import "server-only";
import type { VoteChoice } from "@/data/cases";
import type { VoteCounts, VoteStore } from "./types";

/**
 * Supabase adapter over PostgREST (no SDK dependency needed for two calls).
 * The service role credential is read from env by the caller and used server-side only.
 * Schema: supabase/schema.sql.
 */
export function createSupabaseVoteStore(projectUrl: string, serviceCredential: string): VoteStore {
  const base = `${projectUrl.replace(/\/$/, "")}/rest/v1`;

  function buildHeaders(extra?: Record<string, string>): Headers {
    const h = new Headers(extra);
    h.set("apikey", serviceCredential);
    h.set("Authorization", "Bearer " + serviceCredential);
    h.set("content-type", "application/json");
    return h;
  }

  async function call(pathAndQuery: string, init: { method?: string; body?: string; extra?: Record<string, string> } = {}) {
    const res = await fetch(`${base}${pathAndQuery}`, {
      method: init.method ?? "GET",
      body: init.body,
      headers: buildHeaders(init.extra),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`supabase ${res.status}: ${text.slice(0, 200)}`);
    }
    return res;
  }

  return {
    kind: "supabase",
    async getCounts(caseId) {
      // vote_counts is a view: case_id, choice, count (see supabase/schema.sql)
      const res = await call(`/vote_counts?case_id=eq.${encodeURIComponent(caseId)}&select=choice,count`);
      const rows = (await res.json()) as { choice: VoteChoice; count: number }[];
      const counts: VoteCounts = { yes: 0, skip: 0 };
      for (const row of rows) if (row.choice in counts) counts[row.choice] = Number(row.count) || 0;
      return counts;
    },
    async addVote(caseId, choice, voterHash) {
      try {
        await call(`/votes`, {
          method: "POST",
          extra: { prefer: "return=minimal" },
          body: JSON.stringify({ case_id: caseId, choice, voter_hash: voterHash }),
        });
        return "counted";
      } catch (err) {
        // 409 = unique (case_id, voter_hash) violation, see supabase/schema.sql
        if (err instanceof Error && err.message.startsWith("supabase 409")) return "duplicate";
        throw err;
      }
    },
  };
}
