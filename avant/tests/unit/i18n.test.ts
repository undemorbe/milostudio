import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { TRANSLATED_LOCALES, type TranslatedLocale } from "@/i18n/config";
import { getSite, TRANSLATIONS } from "@/i18n/site";
import { fill, splitLink } from "@/i18n/text";
import { briefAsText, briefFailure, EMPTY_BRIEF, siteField } from "@/lib/brief-draft";
import { campaignRedirect } from "@/lib/campaign-path";
import { pageAlternates, pageUrl, sharePreview, studioJsonLd } from "@/lib/seo";
import { briefSchema, fieldErrors, fieldProblems, LIMITS, SERVICE_OPTIONS, type BriefField } from "@/lib/validation/brief";

/** Every line of text with its address, e.g. "content.faq.0.q". */
function lines(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, v]) => lines(v, path ? `${path}.${key}` : key));
}

const en = new Map(lines(getSite("en")));
const textOf = (locale: TranslatedLocale) => lines(getSite(locale)).filter(([path]) => path !== "locale");

/** Names, product names and data that read the same in every language. */
const SAME_EVERYWHERE =
  /\.(id|slug|number|step|hex|url|src|seen|kind|year|business|hash|art|sourceLabel)$|^content\.series\.name$|\.file\.|\.source\.label$|\.voteOptions\.|\.votePrompt$|\.stack\.tools\.|^ui\.(footer|nav)\./;
const SAME_TEXT = new Set([
  "Redesign", "Studio", "Website", "Smartphone", "Design", "Code", "Apps", "optional", "Notes", "Contact", "Prototype", "Brief", "Marmor",
  "Proun 99", "Joseph Stella", "El Lissitzky", "Brooklyn Bridge", "c. 1923–25", "1915", "1918", "1919–20", "Yale University Art Gallery", "Dallas Museum of Art", "Milo Visual Lab · Brooklyn, NY",
  "Brooklyn, NY", "Kazimir Malevich", "Carroll Gardens, Brooklyn", "WEBSITE", "Nigella", "FAQ", "Business", "Sumac", "Start: 0", "website", "app", "Snow",
]);

/** "3D" is a word ("трёхмерный" in Russian), not a figure. */
const digits = (s: string) => (s.replace(/3D/g, "").match(/\d+/g) ?? []).sort().join(" ");
const NAMES = [
  "Milo Visual Lab", "Shelsky", "Kalustyan", "Arngren", "Peter Pan", "Swift", "Kotlin", "Flutter", "App Store", "Google Play",
  "TikTok", "Instagram", "YouTube", "Telegram", "Next.js", "TypeScript", "React", "Apple Wallet", "Google Wallet", "Literata",
];

describe("fill and splitLink", () => {
  it("fills placeholders and refuses to leave one empty", () => {
    expect(fill("Episode {n}, {name}", { n: "01", name: "X" })).toBe("Episode 01, X");
    expect(() => fill("Episode {n}", {})).toThrow("{n}");
  });

  it("finds the linked words", () => {
    expect(splitLink("See [four brands] here.")).toEqual(["See ", "four brands", " here."]);
    expect(() => splitLink("No link")).toThrow();
  });
});

describe.each(TRANSLATED_LOCALES)("the %s site", (locale) => {
  const text = textOf(locale);

  it("says everything the English one says, list by list", () => {
    expect(text.map(([path]) => path).sort()).toEqual([...en.keys()].filter((p) => p !== "locale").sort());
  });

  it("has no empty lines, stray spaces or leftovers", () => {
    for (const [path, value] of text) {
      expect(value.trim(), path).not.toBe("");
      expect(value, path).not.toMatch(/ {2}|TODO|undefined|—{2}/);
      if (value.trim() !== value) expect(path).toBe("ui.home.seal");
    }
  });

  it("leaves nothing in English by accident", () => {
    const untouched = text.filter(([path, value]) => value === en.get(path) && !SAME_EVERYWHERE.test(path) && !SAME_TEXT.has(value) && /[a-z]{3}/i.test(value));
    expect(untouched).toEqual([]);
  });

  it("keeps placeholders and links where the page expects them", () => {
    const slots = (s: string) => [...(s.match(/\{\w+\}/g) ?? []), ...(s.match(/\[/g) ?? [])].sort();
    for (const [path, value] of text) {
      const lost = slots(en.get(path)!).filter((slot) => !slots(value).includes(slot));
      // English mentions a file in one developer hint; no other slot may go missing or appear.
      expect(lost, path).toEqual([]);
      expect(slots(value).length, path).toBe(slots(en.get(path)!).length);
    }
  });

  it("keeps every number", () => {
    for (const [path, value] of text) expect(digits(value), `${path}: ${value}`).toBe(digits(en.get(path)!));
  });

  it("keeps brand and tool names in their own spelling", () => {
    for (const [path, value] of text) {
      for (const name of NAMES) if (en.get(path)!.includes(name)) expect(value, path).toContain(name);
    }
  });

  it("only translates words: files, links, colors and ids stay the same", () => {
    const technical = /\.(id|slug|number|step|hex|url|src|seen|year|hash)$|\.file\./;
    for (const [path, value] of text) if (path.startsWith("content.") && technical.test(path)) expect(value, path).toBe(en.get(path));
  });
});

describe("alphabets and typography", () => {
  const own = (locale: TranslatedLocale) => lines(TRANSLATIONS[locale]).map(([path, value]) => [`${locale}.${path}`, value] as const);

  it("keeps Russian and Ukrainian letters apart", () => {
    for (const [path, value] of own("ru")) expect(value, path).not.toMatch(/[іїєґ]/i);
    for (const [path, value] of own("uk")) expect(value, path).not.toMatch(/[ыэъё]/i);
  });

  it("has no Latin look-alikes inside Cyrillic words", () => {
    for (const locale of ["ru", "uk"] as const) {
      for (const [path, value] of own(locale)) expect(value, path).not.toMatch(/[а-яёіїєґ][a-z]|[a-z][а-яёіїєґ]/i);
    }
  });

  it("has no Cyrillic in French, German and Italian", () => {
    for (const locale of ["fr", "de", "it"] as const) for (const [path, value] of own(locale)) expect(value, path).not.toMatch(/[а-яё]/i);
  });

  it("uses each language's own quotation marks", () => {
    const foreign = { ru: /["“”„]/, uk: /["“”„]/, fr: /["“”„]/, de: /["”«»]/, it: /["“”„]/ };
    for (const locale of TRANSLATED_LOCALES) for (const [path, value] of own(locale)) expect(value, path).not.toMatch(foreign[locale]);
  });

  it.each(["ru", "uk"] as const)("never lets a dash open a line in %s", (locale) => {
    for (const [path, value] of own(locale)) expect(value, path).not.toMatch(/ —/);
  });

  it("puts a no-break space before French double punctuation", () => {
    for (const [path, value] of own("fr")) {
      expect(value.replace(/https?:/g, ""), path).not.toMatch(/[^\s  ?!][:;?!»](\s|$)|[ ][:;?!»](\s|$)|«(?! )/);
    }
  });
});

describe("English stays as it was", () => {
  it("uses the same words in the form as the shared validation", () => {
    const { form } = getSite("en").ui;
    for (const { id, label } of SERVICE_OPTIONS) {
      expect(form.services[id]).toBe(label);
      expect(form.site[id]).toEqual(siteField(id));
    }
    const broken = { businessName: "", websiteOrInstagram: "x".repeat(LIMITS.websiteOrInstagram + 1), services: [], contact: "Joe", notes: "x".repeat(LIMITS.notes + 1) };
    const { error } = briefSchema.safeParse(broken);
    const problems = fieldProblems(error!);
    for (const [field, message] of Object.entries(fieldErrors(error!)) as [Exclude<BriefField, "featureInSeries" | "company">, string][]) {
      const copy = form.errors[field][problems[field]!];
      expect(fill(copy, { max: field in LIMITS ? LIMITS[field as keyof typeof LIMITS] : 0 })).toBe(message);
    }
    expect(Object.keys(problems).sort()).toEqual(["businessName", "contact", "notes", "services", "websiteOrInstagram"]);
  });
});

describe("the brief in another language", () => {
  const { form } = getSite("ru").ui;

  it("copies out with translated labels", () => {
    const message = briefAsText({ ...EMPTY_BRIEF, businessName: "Кафе", services: ["app"], featureInSeries: true }, form);
    expect(message).toContain("Кафе");
    expect(message).toContain(form.services.app);
    expect(message).not.toMatch(/Business|Needs|app:/);
  });

  it("explains failures in that language", () => {
    expect(briefFailure(404, undefined, form.failures)).toBe(form.failures["not-configured"]);
    expect(briefFailure(500, "surprise", form.failures)).toBe(form.failures.unknown);
  });
});

describe("search engines", () => {
  it("lists every page in every language, each pointing at the others", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    for (const locale of TRANSLATED_LOCALES) {
      for (const path of ["", "/work/nypl", "/client-brief", "/readme", "/active-jobs"]) expect(urls).toContain(pageUrl(`/${locale}${path}`));
    }
    for (const { alternates } of entries) {
      expect(Object.keys(alternates!.languages!).sort()).toEqual(["de", "en", "fr", "it", "ru", "uk", "x-default"]);
      for (const url of Object.values(alternates!.languages!)) expect(urls).toContain(url);
    }
  });

  it("gives a page its own canonical address and the full set of languages", () => {
    const { canonical, languages } = pageAlternates("ru", "/work/nypl");
    expect(canonical).toBe("/ru/work/nypl");
    expect(languages).toMatchObject({ en: "/work/nypl", ru: "/ru/work/nypl", "x-default": "/work/nypl" });
  });

  it("describes the studio and its previews in the page's language", () => {
    const site = getSite("de");
    expect(JSON.parse(studioJsonLd(site)).description).toBe(site.ui.meta.description);
    expect(sharePreview({ title: "T", description: "D", path: "/de/readme" }, site).openGraph).toMatchObject({ locale: "de_DE", url: "/de/readme" });
  });
});

describe("campaign addresses", () => {
  it("fixes the spelling and keeps the language", () => {
    expect(campaignRedirect("/ru/Client_Brief")).toBe("/ru/client-brief");
    expect(campaignRedirect("/DE/README/")).toBe("/de/readme");
    expect(campaignRedirect("/ru/client-brief")).toBeNull();
    expect(campaignRedirect("/ru/Unknown")).toBeNull();
    expect(campaignRedirect("/es/README")).toBeNull();
  });
});

describe("routes", () => {
  it("has every English page in the translated tree as well", () => {
    const pages = (dir: string) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("page.tsx")).sort();
    expect(existsSync("src/app/layout.tsx")).toBe(false);
    expect(pages("src/app/[lang]")).toEqual(pages("src/app/(en)"));
    expect(pages("src/app/(en)").length).toBe(6);
  });
});
