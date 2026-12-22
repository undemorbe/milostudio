import { DEFAULT_LOCALE, LOCALE_KEY, LOCALES, TRANSLATED_LOCALES } from "./config";

/**
 * Sends a first-time visitor to the site in their system language. The pages are static files, so there is
 * no server to read Accept-Language: this runs in the browser, in <head>, before the English page is painted.
 *
 * It sits on English pages only, so a shared /ru link always opens in Russian. It steps aside when
 * - the visitor picked a language in the switcher (that choice wins over the system), or
 * - they came from another page of this site: picking English must work even where storage is blocked.
 *
 * The matching repeats `matchLocale`; tests/unit/i18n-detect.test.ts holds the two together.
 */
export function detectScript(basePath: string): string {
  const config = JSON.stringify({
    base: basePath.replace(/\/+$/, ""),
    key: LOCALE_KEY,
    all: LOCALES,
    translated: TRANSLATED_LOCALES,
    fallback: DEFAULT_LOCALE,
  }).replace(/</g, "\\u003c");

  return `(function (c) {
  try {
    var l = window.location, chosen = null, found = c.fallback;
    try { chosen = window.localStorage.getItem(c.key); } catch (e) {}
    if (c.all.indexOf(chosen) >= 0) {
      found = chosen;
    } else {
      if (document.referrer.indexOf(l.origin + c.base + "/") === 0) return;
      var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
      for (var i = 0; i < list.length; i++) {
        var code = list[i].toLowerCase().split(/[-_]/)[0];
        if (c.all.indexOf(code) >= 0) { found = code; break; }
      }
    }
    if (c.translated.indexOf(found) < 0) return;
    var path = l.pathname.slice(c.base.length) || "/";
    l.replace(c.base + "/" + found + path + l.search + l.hash);
  } catch (e) {}
})(${config});`;
}
