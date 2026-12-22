import { LOCALE_KEY, matchLocale, isLocale, splitLocale, translatedHref, type Locale } from "@/i18n/config";
import { BASE_PATH } from "@/lib/base-path";

function storedChoice(): string | null {
  try {
    return localStorage.getItem(LOCALE_KEY);
  } catch {
    return null;
  }
}

/** Remembers the visitor's pick, so the system language no longer decides for them. */
export function rememberLanguage(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* private mode: the choice holds while they stay on the site, see i18n/detect-script.ts */
  }
}

/** Opens this very page in another language and remembers the choice. */
export function switchLanguage(locale: Locale) {
  rememberLanguage(locale);
  window.location.assign(translatedHref(locale, window.location, BASE_PATH));
}

/** The language for an address that has no page: from the address, then the visitor's pick, then the system. */
export function preferredLanguage(): Locale {
  const { locale } = splitLocale(window.location.pathname.slice(BASE_PATH.length) || "/");
  if (locale !== "en") return locale;
  const chosen = storedChoice();
  return isLocale(chosen) ? chosen : matchLocale(navigator.languages);
}
