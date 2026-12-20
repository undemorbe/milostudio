import "server-only";
import { createTelegramNotifier, type Notifier } from "@/lib/telegram/client";

export type NotifierResolution =
  | { mode: "telegram"; notify: Notifier }
  | { mode: "dev-mock"; notify: Notifier }
  | { mode: "not-configured" };

/**
 * Telegram when both env vars exist. In development without them, a visibly
 * dev-only mock logs the message to the server console. In production without
 * them the brief route reports a configuration error: no fake success.
 * (Kept modular so an email provider can be added as another mode later.)
 */
export function resolveNotifier(): NotifierResolution {
  const botCredential = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (botCredential && chatId) {
    return { mode: "telegram", notify: createTelegramNotifier({ botCredential, chatId }) };
  }
  if (process.env.NODE_ENV !== "production") {
    return {
      mode: "dev-mock",
      notify: async (text) => {
        console.info("\n[brief:DEV-MOCK] Telegram not configured. Message that would be sent:\n" + text + "\n");
        return { ok: true };
      },
    };
  }
  return { mode: "not-configured" };
}
