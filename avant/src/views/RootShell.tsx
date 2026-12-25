import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/app/fonts";
import "@/app/globals.css";
import { DuotoneDefs } from "@/components/art/DuotoneDefs";
import { Colophon } from "@/components/chrome/Colophon";
import { Masthead } from "@/components/chrome/Masthead";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/data/site-config";
import { OG_LOCALES } from "@/i18n/config";
import type { Site } from "@/i18n/site";
import { indexing, studioJsonLd } from "@/lib/seo";

export function shellMetadata({ locale, ui }: Site): Metadata {
  const { title, keywords, shareTitle, description, shareImageAlt } = ui.meta;
  const images = [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: shareImageAlt }];
  return {
    metadataBase: new URL(siteConfig.siteUrl),
    title: { default: title, template: "%s · Milo Visual Lab" },
    description,
    keywords,
    applicationName: siteConfig.shortName,
    ...indexing(),
    openGraph: { type: "website", locale: OG_LOCALES[locale], siteName: siteConfig.shortName, title: shareTitle, description, images },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}

export const shellViewport: Viewport = {
  themeColor: "#eee7d7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

type Props = Readonly<{ site: Site; children: React.ReactNode; /** The <head> element, where a tree needs one. */ head?: React.ReactNode }>;

/** The document around every page. Each language tree has its own root layout, and both render this. */
export function RootShell({ site, children, head }: Props) {
  return (
    <html lang={site.locale} className={fontVariables(site.locale)}>
      {head}
      <body>
        <JsonLd json={studioJsonLd(site)} />
        <DuotoneDefs />
        <Frame site={site}>{children}</Frame>
      </body>
    </html>
  );
}

/** What every page shares inside <body>. The 404 page builds one per language. */
export function Frame({ site, children }: Readonly<{ site: Site; children: React.ReactNode }>) {
  const { locale, ui } = site;
  return (
    <>
      <a href="#main" className="skip">
        {ui.skip}
      </a>
      <Masthead locale={locale} nav={ui.nav} />
      {children}
      <Colophon site={site} />
    </>
  );
}
