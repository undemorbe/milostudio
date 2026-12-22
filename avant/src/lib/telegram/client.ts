import "server-only";

export type NotifyResult = { ok: true } | { ok: false; reason: "upstream" | "timeout" | "network" };
/** `client` names the topic the text goes to. */
export type Notification = { client: string; text: string };
export type Notifier = (message: Notification) => Promise<NotifyResult>;

type Options = {
  botCredential: string;
  chatId: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

type CallResult = { ok: true; result: unknown } | Extract<NotifyResult, { ok: false }>;

/** Telegram's limit for a topic name. */
const TOPIC_NAME_MAX = 128;

const topicName = (client: string) => client.replace(/\s+/g, " ").trim().slice(0, TOPIC_NAME_MAX);

/**
 * Telegram Bot API sender. Server-only; the bot credential never leaves this module.
 * Logs the upstream description, never the credential or chat ID.
 *
 * Every message opens its own forum topic in the supergroup. The bot needs the admin right
 * "Manage topics"; without it the message goes to the main chat, so a client is never lost.
 */
export function createTelegramNotifier({ botCredential, chatId, timeoutMs = 8000, fetchImpl = fetch }: Options): Notifier {
  const call = async (method: string, params: Record<string, unknown>): Promise<CallResult> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(`https://api.telegram.org/bot${botCredential}/${method}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, ...params }),
        signal: controller.signal,
      });
      const body = (await res.json().catch(() => ({}))) as { description?: string; result?: unknown };
      if (res.ok) return { ok: true, result: body.result };
      console.error(`[telegram] ${method} failed`, res.status, body.description ?? "");
      return { ok: false, reason: "upstream" };
    } catch (err) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      console.error(`[telegram] ${method} request error`, isAbort ? "timeout" : (err as Error)?.message);
      return { ok: false, reason: isAbort ? "timeout" : "network" };
    } finally {
      clearTimeout(timer);
    }
  };

  const openTopic = async (client: string): Promise<number | undefined> => {
    const created = await call("createForumTopic", { name: topicName(client) });
    if (!created.ok) return undefined;
    const threadId = (created.result as { message_thread_id?: unknown } | undefined)?.message_thread_id;
    if (typeof threadId === "number") return threadId;
    console.error("[telegram] createForumTopic returned no topic id");
    return undefined;
  };

  return async ({ client, text }) => {
    // Undefined when the topic failed: JSON drops the field and the message lands in the main chat.
    const threadId = await openTopic(client);
    const sent = await call("sendMessage", { message_thread_id: threadId, text, disable_web_page_preview: true });
    return sent.ok ? { ok: true } : sent;
  };
}
