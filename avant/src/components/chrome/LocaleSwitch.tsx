"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { preferredLanguage } from "./language-choice";

const noSubscription = () => () => {};

/** Shows one of several language versions of a page that has a single address. English until the browser is asked. */
export function LocaleSwitch({ versions }: { versions: Record<Locale, { page: ReactNode; title: string }> }) {
  const locale = useSyncExternalStore<Locale>(noSubscription, preferredLanguage, () => "en");
  const { page, title } = versions[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <>
      <title>{title}</title>
      {page}
    </>
  );
}
