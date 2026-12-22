import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { localePath, matchLocale, splitLocale, translatedHref } from "@/i18n/config";
import { detectScript } from "@/i18n/detect-script";

const SYSTEMS: [languages: string[], locale: string][] = [
  [["ru-RU", "ru", "en-US", "en"], "ru"],
  [["uk-UA", "uk", "ru", "en"], "uk"],
  [["uk"], "uk"],
  [["fr-CA"], "fr"],
  [["de-AT", "en"], "de"],
  [["de-CH"], "de"],
  [["it-IT", "it"], "it"],
  [["RU_ru"], "ru"],
  [["en-GB", "ru"], "en"],
  [["pl-PL", "uk", "en"], "uk"],
  [["ja-JP"], "en"],
  // Codes that only look like ours.
  [["fry", "deu-x", "itz"], "en"],
  [[], "en"],
];

type Visit = { languages: string[]; url?: string; base?: string; chosen?: string | null; referrer?: string; storageBlocked?: boolean };

/** Runs the real script against a fake browser; returns where it sent the visitor, or null if it stayed put. */
function visit({ languages, url = "https://milo.example/", base = "", chosen = null, referrer = "", storageBlocked = false }: Visit): string | null {
  let sentTo: string | null = null;
  const { origin, pathname, search, hash } = new URL(url);
  const location = { origin, pathname, search, hash, replace: (to: string) => (sentTo = to) };
  const localStorage = {
    getItem: () => {
      if (storageBlocked) throw new Error("SecurityError");
      return chosen;
    },
  };
  runInNewContext(detectScript(base), { window: { location, localStorage }, document: { referrer }, navigator: { languages } });
  return sentTo;
}

describe("matching the system language", () => {
  it.each(SYSTEMS)("%j reads %s", (languages, locale) => {
    expect(matchLocale(languages)).toBe(locale);
  });

  it.each(SYSTEMS)("the script in the page agrees about %j", (languages, locale) => {
    expect(visit({ languages })).toBe(locale === "en" ? null : `/${locale}/`);
  });
});

describe("the redirect", () => {
  it("keeps the page, the query and the hash", () => {
    expect(visit({ languages: ["de"], url: "https://milo.example/client-brief/?service=app#form" })).toBe("/de/client-brief/?service=app#form");
  });

  it("stays inside the sub-path the site is served from", () => {
    const url = "https://milo.example/milostudio/v1/work/nypl/";
    expect(visit({ languages: ["fr"], url, base: "/milostudio/v1" })).toBe("/milostudio/v1/fr/work/nypl/");
  });

  it("puts the visitor's own choice above the system", () => {
    expect(visit({ languages: ["ru"], chosen: "en" })).toBeNull();
    expect(visit({ languages: ["en"], chosen: "it" })).toBe("/it/");
    expect(visit({ languages: ["ru"], chosen: "nonsense" })).toBe("/ru/");
  });

  it("doesn't bounce someone who picked English while storage is blocked", () => {
    expect(visit({ languages: ["ru"], storageBlocked: true, referrer: "https://milo.example/ru/" })).toBeNull();
    expect(visit({ languages: ["ru"], storageBlocked: true })).toBe("/ru/");
  });

  it("treats the chooser page next door as outside the site", () => {
    const url = "https://milo.example/milostudio/v1/";
    expect(visit({ languages: ["ru"], url, base: "/milostudio/v1", referrer: "https://milo.example/milostudio/" })).toBe("/milostudio/v1/ru/");
  });
});

describe("addresses", () => {
  it.each([
    ["ru", "/", "/ru"],
    ["ru", "/#work", "/ru#work"],
    ["uk", "/client-brief?service=app", "/uk/client-brief?service=app"],
    ["de", "/work/nypl", "/de/work/nypl"],
    ["en", "/work/nypl", "/work/nypl"],
  ] as const)("%s %s -> %s", (locale, path, expected) => {
    expect(localePath(locale, path)).toBe(expected);
  });

  it.each([
    ["/", "en", "/"],
    ["/ru", "ru", "/"],
    ["/ru/", "ru", "/"],
    ["/it/work/nypl/", "it", "/work/nypl"],
    ["/client-brief/", "en", "/client-brief"],
    ["/russia", "en", "/russia"],
  ])("splits %s", (pathname, locale, path) => {
    expect(splitLocale(pathname)).toEqual({ locale, path });
  });
});

describe("the language switcher", () => {
  const at = (url: string) => new URL(url, "https://milo.example");

  it.each([
    ["ru", "/", "", "/ru/"],
    ["en", "/ru/", "", "/"],
    ["de", "/fr/client-brief/?service=app#form", "", "/de/client-brief/?service=app#form"],
    ["en", "/fr/work/nypl", "", "/work/nypl"],
    ["it", "/milostudio/v1/uk/readme/", "/milostudio/v1", "/milostudio/v1/it/readme/"],
    ["en", "/milostudio/v1/uk/", "/milostudio/v1", "/milostudio/v1/"],
    ["uk", "/milostudio/v1/", "/milostudio/v1", "/milostudio/v1/uk/"],
  ] as const)("%s from %s", (locale, url, base, expected) => {
    expect(translatedHref(locale, at(url), base)).toBe(expected);
  });
});
