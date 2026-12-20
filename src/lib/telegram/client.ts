import "server-only";

export type NotifyResult = { ok: true } | { ok: false; reason: "upstream" | "timeout" | "network" };
export type Notifier = (text: string) => Promise<NotifyResult>;

type Options = {
  botCredential: string;
  chatId: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

/**
 * Telegram Bot API sender. Server-only; the bot credential never leaves this module.
 * Logs the upstream description, never the credential or chat ID.
 */
export function createTelegramNotifier({ botCredential, chatId, timeoutMs = 8000, fetchImpl = fetch }: Options): Notifier {
  return async (text) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(`https://api.telegram.org/bot${botCredential}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
        signal: controller.signal,
      });
      if (res.ok) return { ok: true };
      const detail = await res.json().catch(() => ({}));
      console.error("[telegram] sendMessage failed", res.status, (detail as { description?: string }).description ?? "");
      return { ok: false, reason: "upstream" };
    } catch (err) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      console.error("[telegram] request error", isAbort ? "timeout" : (err as Error)?.message);
      return { ok: false, reason: isAbort ? "timeout" : "network" };
    } finally {
      clearTimeout(timer);
    }
  };
}
