import type { Metadata } from "next";
import { LocaleSwitch } from "@/components/chrome/LocaleSwitch";
import { LOCALES, type Locale } from "@/i18n/config";
import { getSite } from "@/i18n/site";
import { DuotoneDefs } from "@/components/art/DuotoneDefs";
import { NotFoundView } from "@/views/NotFoundView";
import { Frame, shellViewport } from "@/views/RootShell";
import { captionFont, fontVariables } from "./fonts";
import "./globals.css";

const { ui } = getSite("en");

/** No title here: a metadata title would stay English, so LocaleSwitch renders it. */
export const metadata: Metadata = { description: ui.notFound.body };
export const viewport = shellViewport;

/**
 * One file answers for every missing address in every language, so all six versions are in it
 * and the browser shows the one that fits the address or the visitor.
 */
export default function GlobalNotFound() {
  const entries = LOCALES.map((locale) => {
    const site = getSite(locale);
    const page = (
      <div className={captionFont(locale).variable}>
        <Frame site={site}>
          <NotFoundView site={site} />
        </Frame>
      </div>
    );
    return [locale, { page, title: `${site.ui.notFound.metaTitle} · Milo Visual Lab` }] as const;
  });
  return (
    <html lang="en" className={fontVariables("en")}>
      <body>
        <DuotoneDefs />
        <LocaleSwitch versions={Object.fromEntries(entries) as Record<Locale, { page: React.ReactNode; title: string }>} />
      </body>
    </html>
  );
}
