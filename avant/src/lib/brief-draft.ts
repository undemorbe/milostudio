import { enUi } from "@/i18n/locales/en";
import type { Ui } from "@/i18n/types";
import { LIMITS, SERVICE_OPTIONS, type ServiceOptionId } from "@/lib/validation/brief";

/** What the brief form holds while it is being filled in. */
export type BriefValues = {
  businessName: string;
  websiteOrInstagram: string;
  services: ServiceOptionId[];
  contact: string;
  notes: string;
  featureInSeries: boolean;
  /** Honeypot. */
  company: string;
};

export const DRAFT_KEY = "milo-brief-draft";

export const EMPTY_BRIEF: BriefValues = {
  businessName: "",
  websiteOrInstagram: "",
  services: [],
  contact: "",
  notes: "",
  featureInSeries: false,
  company: "",
};

const TEXT_FIELDS = ["businessName", "websiteOrInstagram", "contact", "notes"] as const;

export function serializeDraft(values: BriefValues): string {
  return JSON.stringify({ ...values, company: undefined });
}

/** Reads a stored draft. Storage is outside our control, so every field is checked and bad ones are dropped. */
export function parseDraft(raw: string | null): BriefValues | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
  const stored = data as Record<string, unknown>;

  const draft: BriefValues = { ...EMPTY_BRIEF, featureInSeries: stored.featureInSeries === true };
  for (const key of TEXT_FIELDS) {
    const value = stored[key];
    if (typeof value === "string") draft[key] = value.slice(0, LIMITS[key]);
  }
  if (Array.isArray(stored.services)) {
    const services = stored.services;
    draft.services = SERVICE_OPTIONS.map((o) => o.id).filter((id) => services.includes(id));
  }
  return draft;
}

/** A picked option alone is one click; typed text is work somebody would hate to lose. */
export function isWorthKeeping(values: BriefValues): boolean {
  return TEXT_FIELDS.some((key) => values[key].trim() !== "");
}

/** What the form opens with. A link such as ?service=build is a fresh choice, so it overrides the stored one. */
export function openingValues(draft: BriefValues | null, link: { service?: ServiceOptionId; series?: boolean }): BriefValues {
  const values = { ...EMPTY_BRIEF, ...draft };
  if (link.service) values.services = [link.service];
  if (link.series) values.featureInSeries = true;
  return values;
}

/** The brief as a message, for when the form can't deliver it. */
export function briefAsText(values: BriefValues, { message, services }: Pick<Ui["form"], "message" | "services"> = enUi.form): string {
  const lines: [string, string][] = [
    [message.business, values.businessName],
    [message.needs, values.services.map((id) => services[id]).join(", ")],
    [message.site, values.websiteOrInstagram],
    [message.contact, values.contact],
    [message.notes, values.notes],
    [message.series, values.featureInSeries ? message.yes : ""],
  ];
  const answered = lines.filter(([, value]) => value.trim() !== "").map(([label, value]) => `${label}: ${value.trim()}`);
  return [message.title, ...answered].join("\n");
}

/** The link we ask for depends on what the project starts from. */
export function siteField(service: ServiceOptionId | undefined, fields: Ui["form"]["site"] = enUi.form.site): Ui["form"]["site"]["unsure"] {
  return fields[service ?? "unsure"];
}

/** On static hosting there is no API at all, which reads as 404 or 405: the same news as an unconfigured inbox. */
export function briefFailure(status: number, error: string | undefined, failures: Ui["form"]["failures"] = enUi.form.failures): string {
  if (status === 404 || status === 405) return failures["not-configured"];
  const known: Partial<Record<string, string>> = failures;
  return known[error ?? ""] ?? failures.unknown;
}
