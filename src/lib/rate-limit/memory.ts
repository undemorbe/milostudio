/**
 * Fixed-window, in-memory rate limiter.
 * On serverless hosts each instance keeps its own window, so this is basic
 * abuse protection, not a guarantee. Swap for Upstash/Vercel KV if needed.
 */
export type RateLimiter = { check: (key: string) => { ok: boolean; retryAfterSec: number } };

export function createRateLimiter({
  limit,
  windowMs,
  now = Date.now,
  maxKeys = 5000,
}: {
  limit: number;
  windowMs: number;
  now?: () => number;
  maxKeys?: number;
}): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return {
    check(key) {
      const t = now();
      const entry = hits.get(key);
      if (!entry || t > entry.resetAt) {
        if (hits.size >= maxKeys) hits.clear();
        hits.set(key, { count: 1, resetAt: t + windowMs });
        return { ok: true, retryAfterSec: 0 };
      }
      entry.count += 1;
      const ok = entry.count <= limit;
      return { ok, retryAfterSec: ok ? 0 : Math.ceil((entry.resetAt - t) / 1000) };
    },
  };
}

export function clientKey(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || headers.get("x-real-ip") || "unknown";
}
