"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { LOCALE_NAMES, LOCALES, localePath, splitLocale, type Locale } from "@/i18n/config";
import { rememberLanguage, switchLanguage } from "./language-choice";

/** The page in every language, as plain links: they work without JavaScript and in a new tab. */
export function LanguageLinks({ locale, className }: { locale: Locale; className?: string }) {
  const { path } = splitLocale(usePathname());

  const choose = (e: MouseEvent, to: Locale) => {
    const opensElsewhere = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    if (opensElsewhere) return rememberLanguage(to);
    e.preventDefault();
    switchLanguage(to);
  };

  return (
    <ul className={className}>
      {LOCALES.map((l) => (
        <li key={l}>
          <Link
            href={localePath(l, path)}
            prefetch={false}
            hrefLang={l}
            lang={l}
            className="label"
            aria-current={l === locale ? "true" : undefined}
            onClick={(e) => choose(e, l)}
          >
            {LOCALE_NAMES[l]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
