"use client";

import { isLocale, LOCALE_CODES, LOCALE_NAMES, LOCALES, type Locale } from "@/i18n/config";
import { switchLanguage } from "./language-choice";
import s from "./LanguageSelect.module.css";

/** The native select lies unseen over a two-letter code: full names in the list, no room taken in the bar. */
export function LanguageSelect({ locale, label }: { locale: Locale; label: string }) {
  return (
    <span className={`${s.box} label`}>
      <span aria-hidden>{LOCALE_CODES[locale]}</span>
      <select
        name="language"
        className={s.select}
        aria-label={label}
        value={locale}
        onChange={({ target }) => {
          if (isLocale(target.value)) switchLanguage(target.value);
        }}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </span>
  );
}
