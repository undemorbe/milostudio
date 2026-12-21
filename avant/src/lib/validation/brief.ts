import { z } from "zod";

/** Shared by the client form and the /api/brief route. */
export const SERVICE_OPTIONS = [
  { id: "website", label: "Website Redesign" },
  { id: "merch", label: "Merch & Packaging" },
  { id: "identity", label: "Brand Identity" },
  { id: "episode", label: "Feature in an Episode" },
] as const;

export type ServiceOptionId = (typeof SERVICE_OPTIONS)[number]["id"];

const serviceIds = SERVICE_OPTIONS.map((s) => s.id) as [ServiceOptionId, ...ServiceOptionId[]];

export const LIMITS = {
  businessName: 120,
  websiteOrInstagram: 200,
  contact: 160,
  notes: 1500,
} as const;

/** Collapse control characters so a brief can't break the notification layout. */
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim();

const requiredText = (max: number, label: string) =>
  z
    .string({ error: `${label} is required.` })
    .transform(clean)
    .pipe(
      z
        .string()
        .min(1, { error: `${label} is required.` })
        .max(max, { error: `${label} is too long (max ${max} characters).` }),
    );

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const briefSchema = z.object({
  businessName: requiredText(LIMITS.businessName, "Business name"),
  websiteOrInstagram: requiredText(LIMITS.websiteOrInstagram, "Website or Instagram"),
  services: z
    .array(z.enum(serviceIds, { error: "Unknown service." }), { error: "Pick at least one option." })
    .max(serviceIds.length)
    .transform((list) => Array.from(new Set(list)))
    .pipe(z.array(z.enum(serviceIds)).min(1, { error: "Pick at least one option." })),
  contact: requiredText(LIMITS.contact, "Contact").refine((v) => !v.includes("@") || v.startsWith("@") || EMAIL_RE.test(v), {
    error: "That email looks incomplete. Or leave an @handle instead.",
  }),
  notes: z
    .string()
    .optional()
    .default("")
    .transform(clean)
    .pipe(z.string().max(LIMITS.notes, { error: `Notes are too long (max ${LIMITS.notes} characters).` })),
  /** Honeypot. Humans never see or fill it. */
  company: z.string().max(200).optional().default(""),
});

export type BriefInput = z.input<typeof briefSchema>;
export type Brief = z.output<typeof briefSchema>;
export type BriefField = keyof Brief;

export function fieldErrors(error: z.ZodError): Partial<Record<BriefField, string>> {
  const out: Partial<Record<BriefField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as BriefField | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

export function serviceLabel(id: ServiceOptionId): string {
  return SERVICE_OPTIONS.find((s) => s.id === id)?.label ?? id;
}
