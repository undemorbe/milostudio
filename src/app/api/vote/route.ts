import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { caseIds } from "@/data/cases";
import { clientKey, createRateLimiter } from "@/lib/rate-limit/memory";
import { voteSchema } from "@/lib/validation/vote";
import { getVoteStore } from "@/lib/votes";
import { summarize } from "@/lib/votes/types";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 1024;
const limiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

const json = (body: unknown, status = 200, extra?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store", ...extra } });

export async function GET(req: NextRequest) {
  const caseId = req.nextUrl.searchParams.get("caseId") ?? "";
  if (!caseIds.includes(caseId)) return json({ error: "unknown-case" }, 400);

  const resolved = getVoteStore();
  if (!resolved.ok) return json({ error: "votes-not-configured" }, 503);
  try {
    return json({ caseId, summary: summarize(await resolved.store.getCounts(caseId)) });
  } catch (err) {
    console.error("[vote] read failed", (err as Error).message);
    return json({ error: "storage-unavailable" }, 502);
  }
}

export async function POST(req: NextRequest) {
  const { ok, retryAfterSec } = limiter.check(clientKey(req.headers));
  if (!ok) return json({ error: "rate-limited" }, 429, { "retry-after": String(retryAfterSec) });

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "payload-too-large" }, 413);

  let parsed;
  try {
    parsed = voteSchema.safeParse(JSON.parse(raw));
  } catch {
    return json({ error: "invalid-json" }, 400);
  }
  if (!parsed.success) return json({ error: "invalid-vote" }, 400);

  const resolved = getVoteStore();
  if (!resolved.ok) return json({ error: "votes-not-configured" }, 503);

  const { caseId, choice, voterId } = parsed.data;
  // Only a salted hash is stored; it is a duplicate guard, not identity.
  const voterHash = voterId ? createHash("sha256").update(`${caseId}:${voterId}`).digest("hex") : null;

  try {
    const status = await resolved.store.addVote(caseId, choice, voterHash);
    const summary = summarize(await resolved.store.getCounts(caseId));
    return json({ caseId, status, summary }, status === "counted" ? 201 : 200);
  } catch (err) {
    console.error("[vote] write failed", (err as Error).message);
    return json({ error: "storage-unavailable" }, 502);
  }
}
