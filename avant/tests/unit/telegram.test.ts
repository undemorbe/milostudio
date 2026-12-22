import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatBriefMessage } from "@/lib/brief/format";
import { createTelegramNotifier } from "@/lib/telegram/client";

const brief = {
  businessName: "Joe's <Bagels>",
  websiteOrInstagram: "@joes",
  services: ["redesign"] as ("redesign" | "build" | "unsure")[],
  contact: "joe@joes.nyc",
  notes: "",
  featureInSeries: false,
  company: "",
};

describe("formatBriefMessage", () => {
  it("renders the agreed plain-text format with a server timestamp", () => {
    const msg = formatBriefMessage(brief, new Date("2026-12-20T15:00:00Z"));
    expect(msg).toContain("NEW CLIENT BRIEF — MILO VISUAL LAB");
    expect(msg).toContain("Business: Joe's <Bagels>");
    expect(msg).toContain("Project: Redesign an existing site");
    expect(msg).toContain("Current site / IG: @joes");
    expect(msg).toContain("Notes: —");
    expect(msg).toMatch(/Received: .*2026/);
  });

  it("marks a missing current site instead of printing an empty line", () => {
    const msg = formatBriefMessage({ ...brief, services: ["build"], websiteOrInstagram: "" }, new Date("2026-12-20T15:00:00Z"));
    expect(msg).toContain("Project: New site from scratch");
    expect(msg).toContain("Current site / IG: none yet");
  });

  it("flags a series application so it stands out in the chat", () => {
    expect(formatBriefMessage(brief, new Date()).includes("Series:")).toBe(false);
    const msg = formatBriefMessage({ ...brief, featureInSeries: true }, new Date("2026-12-20T15:00:00Z"));
    expect(msg).toContain("Series: YES, wants to be featured in an episode");
  });
});

describe("telegram notifier", () => {
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  const topicCreated = () => reply({ ok: true, result: { message_thread_id: 42, name: "Joe's" } });
  const setup = (...responses: (Response | Error)[]) => {
    const fetchMock = vi.fn<typeof fetch>();
    for (const r of responses) {
      if (r instanceof Error) fetchMock.mockRejectedValueOnce(r);
      else fetchMock.mockResolvedValueOnce(r);
    }
    const notify = createTelegramNotifier({ botCredential: "T", chatId: "C", fetchImpl: fetchMock });
    const calls = () => fetchMock.mock.calls.map(([url, init]) => ({ url, body: JSON.parse(String(init?.body)) }));
    return { notify, calls };
  };
  const message = { client: "Joe's", text: "hello" };

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens a topic named after the client and posts plain text (no parse_mode) into it", async () => {
    const { notify, calls } = setup(topicCreated(), reply({ ok: true }));
    await expect(notify(message)).resolves.toEqual({ ok: true });
    expect(calls()).toEqual([
      { url: "https://api.telegram.org/botT/createForumTopic", body: { chat_id: "C", name: "Joe's" } },
      { url: "https://api.telegram.org/botT/sendMessage", body: { chat_id: "C", message_thread_id: 42, text: "hello", disable_web_page_preview: true } },
    ]);
  });

  it("keeps the topic name on one line and within Telegram's 128 characters", async () => {
    const { notify, calls } = setup(topicCreated(), reply({ ok: true }));
    await notify({ client: `Joe's\n\tBagels ${"x".repeat(200)}`, text: "hello" });
    const { name } = calls()[0].body;
    expect(name).toMatch(/^Joe's Bagels x+$/);
    expect(name).toHaveLength(128);
  });

  it("still delivers to the main chat when the topic can't be created", async () => {
    const failures = [reply({ ok: false, description: "not enough rights" }, 400), reply({ ok: true }), new Error("network")];
    for (const failure of failures) {
      const { notify, calls } = setup(failure, reply({ ok: true }));
      await expect(notify(message)).resolves.toEqual({ ok: true });
      expect(calls()[1].body).toEqual({ chat_id: "C", text: "hello", disable_web_page_preview: true });
    }
  });

  it("returns a controlled error when the message itself is refused", async () => {
    const { notify } = setup(topicCreated(), reply({ ok: false, description: "chat not found" }, 400));
    await expect(notify(message)).resolves.toEqual({ ok: false, reason: "upstream" });
  });

  it("returns a timeout error when fetch aborts", async () => {
    const { notify } = setup(topicCreated(), Object.assign(new Error("aborted"), { name: "AbortError" }));
    await expect(notify(message)).resolves.toEqual({ ok: false, reason: "timeout" });
  });
});
