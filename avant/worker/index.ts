/**
 * Cloudflare Worker for the domain. Pages are static files from `next build` (output: export);
 * this code runs only for /api/* and for addresses with no file behind them (see ../../wrangler.jsonc).
 */
import { createBriefHandler } from "@/lib/brief/handler";
import { resolveNotifier } from "@/lib/brief/notifier";
import { campaignRedirect } from "@/lib/campaign-path";

export type Env = {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  /** Secrets, set in the Cloudflare dashboard. */
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
};

const handleBrief = createBriefHandler();

function brief(req: Request, env: Env): Promise<Response> | Response {
  if (req.method !== "POST") {
    return Response.json({ error: "method-not-allowed" }, { status: 405, headers: { allow: "POST" } });
  }
  // Always production here: without the secrets the form gets an error, never the dev mock's success.
  const notifier = resolveNotifier({ ...env, NODE_ENV: "production" });
  return handleBrief(req, notifier, req.headers.get("cf-connecting-ip") ?? "unknown");
}

const worker = {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/api/brief") return brief(req, env);
    if (url.pathname.startsWith("/api/")) return Response.json({ error: "not-found" }, { status: 404 });

    const canonical = campaignRedirect(url.pathname);
    if (canonical) {
      url.pathname = `${canonical}/`;
      return Response.redirect(url.href, 308);
    }
    return env.ASSETS.fetch(req);
  },
};

export default worker;
