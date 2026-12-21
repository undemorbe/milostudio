import "server-only";
import path from "node:path";
import { createFileVoteStore } from "./file-store";
import { createSupabaseVoteStore } from "./supabase-store";
import type { VoteStore } from "./types";

export type VoteStoreResolution = { ok: true; store: VoteStore } | { ok: false; reason: "not-configured" };

let cached: VoteStoreResolution | null = null;

/**
 * Supabase when configured. Otherwise a JSON file in .data/, but only outside
 * production: in-memory/ephemeral counts are never presented as real persistence.
 */
export function getVoteStore(): VoteStoreResolution {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    cached = { ok: true, store: createSupabaseVoteStore(url, key) };
  } else if (process.env.NODE_ENV !== "production" || process.env.MILO_ALLOW_FILE_VOTES === "1") {
    cached = { ok: true, store: createFileVoteStore(path.join(process.cwd(), ".data", "votes.json")) };
  } else {
    cached = { ok: false, reason: "not-configured" };
  }
  return cached;
}
