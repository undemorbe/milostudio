import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBriefHandler } from "@/lib/brief/handler";
import { resolveNotifier, type NotifierResolution } from "@/lib/brief/notifier";
import { campaignRedirect } from "@/lib/campaign-path";
import worker from "../../worker/index";

const brief = {
  services: ["app"],
  businessName: "Joe's Bagels",
  websiteOrInstagram: "",
  contact: "joe@example.com",
  notes: "",
  featureInSeries: false,
  company: "",
};

const post = (body: unknown, headers: Record<string, string> = {}, path = "/api/brief") =>
  new Request(`https://example.com${path}`, { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) });

const telegram = (ok = true) => {
  const notify = vi.fn(async () => (ok ? { ok: true as const } : { ok: false as const, reason: "upstream" as const }));
  return { notify, resolution: { mode: "telegram", notify } satisfies NotifierResolution };
};

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("brief handler", () => {
  it("delivers a valid brief and says so", async () => {
    const { notify, resolution } = telegram();
    const res = await createBriefHandler()(post(brief), resolution, "a");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, devMock: false });
    expect(notify).toHaveBeenCalledWith({ client: "Joe's Bagels", text: expect.stringContaining("Business: Joe's Bagels") });
  });

  it("rejects broken, oversized and incomplete briefs without sending", async () => {
    const { notify, resolution } = telegram();
    const handle = createBriefHandler();
    expect((await handle(post("{"), resolution, "a")).status).toBe(400);
    expect((await handle(post("x".repeat(9000)), resolution, "a")).status).toBe(413);
    expect((await handle(post({ ...brief, contact: "" }), resolution, "a")).status).toBe(422);
    expect((await handle(post({ ...brief, contact: "call me" }), resolution, "a")).status).toBe(422);
    expect(notify).not.toHaveBeenCalled();
  });

  it("answers a bot that fills the honeypot like a success, but sends nothing", async () => {
    const { notify, resolution } = telegram();
    expect((await createBriefHandler()(post({ ...brief, company: "x" }), resolution, "a")).status).toBe(202);
    expect(notify).not.toHaveBeenCalled();
  });

  it("limits one visitor, not everyone", async () => {
    const { resolution } = telegram();
    const handle = createBriefHandler();
    for (let i = 0; i < 5; i++) expect((await handle(post(brief), resolution, "a")).status).toBe(200);
    const limited = await handle(post(brief), resolution, "a");
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await handle(post(brief), resolution, "b")).status).toBe(200);
  });

  it("never reports success when nothing was delivered", async () => {
    const handle = createBriefHandler();
    expect((await handle(post(brief), { mode: "not-configured" }, "a")).status).toBe(503);
    expect((await handle(post(brief), telegram(false).resolution, "a")).status).toBe(502);
  });
});

describe("resolveNotifier", () => {
  it("mocks delivery only outside production", () => {
    expect(resolveNotifier({ NODE_ENV: "development" }).mode).toBe("dev-mock");
    expect(resolveNotifier({ NODE_ENV: "production" }).mode).toBe("not-configured");
    expect(resolveNotifier({ TELEGRAM_BOT_TOKEN: "T", TELEGRAM_CHAT_ID: "C" }).mode).toBe("telegram");
  });
});

describe("campaignRedirect", () => {
  it("only moves known pages that aren't already canonical", () => {
    expect(campaignRedirect("/Client_Brief")).toBe("/client-brief");
    expect(campaignRedirect("/README/")).toBe("/readme");
    expect(campaignRedirect("/client-brief")).toBeNull();
    expect(campaignRedirect("/client-brief/")).toBeNull();
    expect(campaignRedirect("/WP_ADMIN")).toBeNull();
  });
});

describe("Cloudflare worker", () => {
  const assets = { fetch: vi.fn(async () => new Response("page")) };
  beforeEach(() => {
    assets.fetch.mockClear();
  });

  it("sends the brief with the bot credentials from its own env", async () => {
    const fetchMock = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetchMock);
    const env = { ASSETS: assets, TELEGRAM_BOT_TOKEN: "T", TELEGRAM_CHAT_ID: "-1001" };
    const res = await worker.fetch(post(brief, { "cf-connecting-ip": "192.0.2.1" }), env);
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith("https://api.telegram.org/botT/createForumTopic", expect.anything());
    expect(fetchMock).toHaveBeenCalledWith("https://api.telegram.org/botT/sendMessage", expect.objectContaining({ body: expect.stringContaining('"chat_id":"-1001"') }));
  });

  it("reports missing secrets instead of pretending to deliver", async () => {
    const res = await worker.fetch(post(brief, { "cf-connecting-ip": "192.0.2.2" }), { ASSETS: assets });
    expect(res.status).toBe(503);
  });

  it("redirects campaign spellings once, straight to the exported page, and keeps the query", async () => {
    const res = await worker.fetch(new Request("https://example.com/ACTIVE_JOBS?utm=x"), { ASSETS: assets });
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://example.com/active-jobs/?utm=x");
    expect(assets.fetch).not.toHaveBeenCalled();
  });

  it("answers other methods and unknown API paths, and leaves pages to the static files", async () => {
    const wrongMethod = await worker.fetch(new Request("https://example.com/api/brief"), { ASSETS: assets });
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.get("allow")).toBe("POST");
    expect((await worker.fetch(new Request("https://example.com/api/vote"), { ASSETS: assets })).status).toBe(404);
    expect(assets.fetch).not.toHaveBeenCalled();
    expect(await (await worker.fetch(new Request("https://example.com/readme/"), { ASSETS: assets })).text()).toBe("page");
  });
});
