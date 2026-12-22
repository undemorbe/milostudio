import { LIMITS, SERVICE_OPTIONS, serviceLabel, type ServiceOptionId } from "@/lib/validation/brief";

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
export function briefAsText(values: BriefValues): string {
  const lines: [string, string][] = [
    ["Business", values.businessName],
    ["Needs", values.services.map(serviceLabel).join(", ")],
    ["Site or Instagram", values.websiteOrInstagram],
    ["Contact", values.contact],
    ["Notes", values.notes],
    ["Open to being featured in the series", values.featureInSeries ? "yes" : ""],
  ];
  const answered = lines.filter(([, value]) => value.trim() !== "").map(([label, value]) => `${label}: ${value.trim()}`);
  return ["Project brief for Milo Visual Lab", ...answered].join("\n");
}

type SiteField = { label: string; placeholder: string };

const SITE_FIELD: Record<ServiceOptionId, SiteField> = {
  redesign: { label: "Your current site", placeholder: "yoursite.com" },
  build: { label: "Instagram, map listing or domain", placeholder: "@yourbrand, or leave empty" },
  app: { label: "Store link, site or Instagram", placeholder: "App Store or Google Play link, or leave empty" },
  unsure: { label: "Current site or Instagram", placeholder: "yoursite.com, @yourbrand, or leave empty" },
};

/** The link we ask for depends on what the project starts from. */
export function siteField(service: ServiceOptionId | undefined): SiteField {
  return SITE_FIELD[service ?? "unsure"];
}

const FAILURES: Record<string, string> = {
  "not-configured": "The brief inbox isn't connected yet, so nothing was sent. Your answers are safe here: copy them or come back later.",
  "delivery-failed": "We couldn't deliver your brief just now. Nothing was lost on your side: try again in a moment.",
  "rate-limited": "That's a few briefs in a row. Wait a few minutes and try again.",
  "payload-too-large": "That's a bit long. Trim the notes and try again.",
};

/** On static hosting there is no API at all, which reads as 404 or 405: the same news as an unconfigured inbox. */
export function briefFailure(status: number, error: string | undefined): string {
  if (status === 404 || status === 405) return FAILURES["not-configured"];
  return FAILURES[error ?? ""] ?? "Something went wrong and your brief was not sent. Please try again.";
}
