import "server-only";
import { createTelegramNotifier, type Notifier } from "@/lib/telegram/client";

export type NotifierResolution =
  | { mode: "telegram"; notify: Notifier }
  | { mode: "dev-mock"; notify: Notifier }
  | { mode: "not-configured" };

export type NotifierEnv = { TELEGRAM_BOT_TOKEN?: string; TELEGRAM_CHAT_ID?: string; NODE_ENV?: string };

/**
 * Telegram when both env vars exist. In development without them, a visibly
 * dev-only mock logs the message to the server console. In production without
 * them the brief route reports a configuration error: no fake success.
 * (Kept modular so an email provider can be added as another mode later.)
 */
export function resolveNotifier(env: NotifierEnv = process.env): NotifierResolution {
  const botCredential = env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID;
  if (botCredential && chatId) {
    return { mode: "telegram", notify: createTelegramNotifier({ botCredential, chatId }) };
  }
  if (env.NODE_ENV !== "production") {
    return {
      mode: "dev-mock",
      notify: async ({ client, text }) => {
        console.info("\n[brief:DEV-MOCK] Telegram not configured. Message that would be sent to the topic \"" + client + "\":\n" + text + "\n");
        return { ok: true };
      },
    };
  }
  return { mode: "not-configured" };
}
