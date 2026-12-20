import type { Brief } from "@/lib/validation/brief";
import { serviceLabel } from "@/lib/validation/brief";

/** Plain text (no parse_mode), so user input can't inject Telegram markup. */
export function formatBriefMessage(brief: Brief, receivedAt: Date): string {
  const when = receivedAt.toLocaleString("en-US", {
    timeZone: "America/New_York",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return [
    "NEW CLIENT BRIEF — MILO VISUAL LAB",
    "",
    `Business: ${brief.businessName}`,
    `Website / IG: ${brief.websiteOrInstagram}`,
    `Services: ${brief.services.map(serviceLabel).join(", ")}`,
    `Contact: ${brief.contact}`,
    `Notes: ${brief.notes || "—"}`,
    "",
    `Received: ${when} (New York)`,
  ].join("\n");
}
