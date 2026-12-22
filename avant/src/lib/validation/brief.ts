import { z } from "zod";

/** Shared by the client form and the /api/brief route. */
export const SERVICE_OPTIONS = [
  { id: "redesign", label: "Redesign an existing site" },
  { id: "build", label: "New site from scratch" },
  { id: "app", label: "An app: new or redesign" },
  { id: "unsure", label: "Not sure yet, advise me" },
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

/** Anything we can reply to, wherever it sits in the text: "Joe, joe@shop.com or 718 555 0142" is fine. */
const REACHABLE = [
  /[^\s@]+@[^\s@]+\.[^\s@]{2,}/, // email
  /(^|\s)@[\w.]{2,}/, // @handle
  /\d(?:[\s().-]*\d){6,14}/, // phone, 7 to 15 digits
  /[\w-]+\.[a-z]{2,}\/\S/i, // profile link, e.g. instagram.com/joe
];
const CONTACT_HINT = "Leave an email, phone or @handle so we can reply.";

export const briefSchema = z.object({
  businessName: requiredText(LIMITS.businessName, "Business name"),
  /** Optional: a build from scratch may have no site or account yet. */
  websiteOrInstagram: z
    .string()
    .optional()
    .default("")
    .transform(clean)
    .pipe(z.string().max(LIMITS.websiteOrInstagram, { error: `Link is too long (max ${LIMITS.websiteOrInstagram} characters).` })),
  services: z
    .array(z.enum(serviceIds, { error: "Unknown service." }), { error: "Pick at least one option." })
    .max(serviceIds.length)
    .transform((list) => Array.from(new Set(list)))
    .pipe(z.array(z.enum(serviceIds)).min(1, { error: "Pick at least one option." })),
  /** Required: a brief we can't answer is lost. */
  contact: z
    .string({ error: CONTACT_HINT })
    .transform(clean)
    .pipe(
      z
        .string()
        .max(LIMITS.contact, { error: `Contact is too long (max ${LIMITS.contact} characters).` })
        .refine((v) => REACHABLE.some((re) => re.test(v)), { error: CONTACT_HINT }),
    ),
  notes: z
    .string()
    .optional()
    .default("")
    .transform(clean)
    .pipe(z.string().max(LIMITS.notes, { error: `Notes are too long (max ${LIMITS.notes} characters).` })),
  /** Wants the project shown on camera as an episode of the studio's series. */
  featureInSeries: z.boolean({ error: "Invalid series choice." }).optional().default(false),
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

/** Why a field was refused, without the wording, so a page can say it in its own language. */
export type FieldProblem = "missing" | "tooLong";

export function fieldProblems(error: z.ZodError): Partial<Record<BriefField, FieldProblem>> {
  const out: Partial<Record<BriefField, FieldProblem>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as BriefField | undefined;
    if (key && !out[key]) out[key] = issue.code === "too_big" ? "tooLong" : "missing";
  }
  return out;
}

export function serviceLabel(id: ServiceOptionId): string {
  return SERVICE_OPTIONS.find((s) => s.id === id)?.label ?? id;
}
