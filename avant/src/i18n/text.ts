import type { Locale } from "./config";

/** Puts values into a line of copy: fill("Episode {n}", { n: "01" }). A missing value is a bug, so it throws. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!(key in values)) throw new Error(`No value for {${key}} in "${template}"`);
    return String(values[key]);
  });
}

/** "See [four brands] we redrew." -> ["See ", "four brands", " we redrew."]: the bracketed words become the link. */
export function splitLink(text: string): [before: string, link: string, after: string] {
  const match = /^([^[]*)\[([^\]]+)\](.*)$/.exec(text);
  if (!match) throw new Error(`No [link] in "${text}"`);
  return [match[1], match[2], match[3]];
}

/** "2026-12-22" -> "December 22, 2026", "22 декабря 2026 г.", "22. Dezember 2026"… */
export function longDate(locale: Locale, isoDay: string): string {
  const tag = locale === "en" ? "en-US" : locale;
  return new Intl.DateTimeFormat(tag, { dateStyle: "long", timeZone: "UTC" }).format(new Date(isoDay));
}
