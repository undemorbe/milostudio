import { NextResponse, type NextRequest } from "next/server";
import { formatBriefMessage } from "@/lib/brief/format";
import { resolveNotifier } from "@/lib/brief/notifier";
import { clientKey, createRateLimiter } from "@/lib/rate-limit/memory";
import { briefSchema, fieldErrors } from "@/lib/validation/brief";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8 * 1024;
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60_000 });

const json = (body: unknown, status = 200, extra?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store", ...extra } });

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "payload-too-large" }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "invalid-json" }, 400);
  }

  const parsed = briefSchema.safeParse(body);
  if (!parsed.success) return json({ error: "validation", fields: fieldErrors(parsed.error) }, 422);

  // Honeypot filled: answer like a success so bots don't adapt, but send nothing.
  if (parsed.data.company) return json({ ok: true }, 202);

  const { ok, retryAfterSec } = limiter.check(clientKey(req.headers));
  if (!ok) return json({ error: "rate-limited" }, 429, { "retry-after": String(retryAfterSec) });

  const notifier = resolveNotifier();
  if (notifier.mode === "not-configured") {
    console.error("[brief] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID are not set; brief not delivered");
    return json({ error: "not-configured" }, 503);
  }

  // Server-generated timestamp only.
  const result = await notifier.notify(formatBriefMessage(parsed.data, new Date()));
  if (!result.ok) return json({ error: "delivery-failed" }, 502);

  return json({ ok: true, devMock: notifier.mode === "dev-mock" }, 200);
}
