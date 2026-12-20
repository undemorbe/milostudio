import type { VoteChoice } from "@/data/cases";

export type VoteCounts = Record<VoteChoice, number>;

export type VoteSummary = VoteCounts & { total: number; yesPct: number; skipPct: number };

/** Storage boundary. Implementations: Supabase (production), JSON file (local dev only). */
export interface VoteStore {
  readonly kind: "supabase" | "file";
  getCounts(caseId: string): Promise<VoteCounts>;
  /** "duplicate" when this voter hash already voted on this case. */
  addVote(caseId: string, choice: VoteChoice, voterHash: string | null): Promise<"counted" | "duplicate">;
}

export function summarize(counts: VoteCounts): VoteSummary {
  const total = counts.yes + counts.skip;
  const yesPct = total === 0 ? 0 : Math.round((counts.yes / total) * 100);
  return { ...counts, total, yesPct, skipPct: total === 0 ? 0 : 100 - yesPct };
}
