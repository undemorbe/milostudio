import { describe, expect, it, vi } from "vitest";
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
  it("posts plain text (no parse_mode) to the bot API", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const notify = createTelegramNotifier({ botCredential: "T", chatId: "C", fetchImpl: fetchMock });
    await expect(notify("hello")).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.telegram.org/botT/sendMessage");
    const body = JSON.parse(init.body);
    expect(body).toEqual({ chat_id: "C", text: "hello", disable_web_page_preview: true });
  });

  it("returns a controlled error on upstream failure", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: false, description: "chat not found" }), { status: 400 }));
    const notify = createTelegramNotifier({ botCredential: "T", chatId: "C", fetchImpl: fetchMock });
    await expect(notify("hello")).resolves.toEqual({ ok: false, reason: "upstream" });
  });

  it("returns a timeout error when fetch aborts", async () => {
    const fetchMock = vi.fn().mockRejectedValue(Object.assign(new Error("aborted"), { name: "AbortError" }));
    const notify = createTelegramNotifier({ botCredential: "T", chatId: "C", fetchImpl: fetchMock });
    await expect(notify("hello")).resolves.toEqual({ ok: false, reason: "timeout" });
  });
});
