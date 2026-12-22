/** Languages the site speaks. English is the default and keeps the plain addresses; the rest live under /<code>. */
export const LOCALES = ["en", "ru", "uk", "fr", "de", "it"] as const;
export type Locale = (typeof LOCALES)[number];
export type TranslatedLocale = Exclude<Locale, "en">;

export const DEFAULT_LOCALE = "en" satisfies Locale;
export const TRANSLATED_LOCALES = LOCALES.filter((l): l is TranslatedLocale => l !== DEFAULT_LOCALE);

/** Each language named in itself: a reader looks for their own word. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  ru: "Русский",
  uk: "Українська",
  fr: "Français",
  de: "Deutsch",
  it: "Italiano",
};

/** Open Graph wants a territory too. */
export const OG_LOCALES: Record<Locale, string> = {
  en: "en_US",
  ru: "ru_RU",
  uk: "uk_UA",
  fr: "fr_FR",
  de: "de_DE",
  it: "it_IT",
};

/** Where the visitor's own choice in the language switcher is kept. */
export const LOCALE_KEY = "milo-locale";

export function isLocale(value: unknown): value is Locale {
  return (LOCALES as readonly unknown[]).includes(value);
}

/**
 * The first language on the visitor's list that the site speaks. Order matters: someone who puts
 * English above Russian gets English. Regions don't: de-AT and de-CH both read German.
 */
export function matchLocale(languages: readonly string[]): Locale {
  for (const tag of languages) {
    const language = tag.toLowerCase().split(/[-_]/)[0];
    if (isLocale(language)) return language;
  }
  return DEFAULT_LOCALE;
}

/** "/ru/work/nypl/" -> { locale: "ru", path: "/work/nypl" }. No base path in, none out. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const [, first, ...rest] = pathname.replace(/\/+$/, "").split("/");
  const prefixed = first !== DEFAULT_LOCALE && isLocale(first);
  if (!prefixed) return { locale: DEFAULT_LOCALE, path: pathname.replace(/\/+$/, "") || "/" };
  return { locale: first, path: `/${rest.join("/")}` };
}

/** A site address in the given language: ("ru", "/#work") -> "/ru#work". Takes the English address. */
export function localePath(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  return `/${locale}${path.replace(/^\/(?=$|[?#])/, "")}`;
}

/** Two letters for the switcher. Ukrainian readers look for UA; "UK" would read as Britain. */
export const LOCALE_CODES: Record<Locale, string> = { en: "EN", ru: "RU", uk: "UA", fr: "FR", de: "DE", it: "IT" };

type Address = { pathname: string; search: string; hash: string };

/** The same page in another language, with its query and hash. `address` is the browser's, so it carries the base path. */
export function translatedHref(locale: Locale, { pathname, search, hash }: Address, basePath: string): string {
  const base = basePath.replace(/\/+$/, "");
  const { path } = splitLocale(pathname.slice(base.length) || "/");
  const target = localePath(locale, path);
  const slash = pathname.endsWith("/") && !target.endsWith("/") ? "/" : "";
  return `${base}${target}${slash}${search}${hash}`;
}
