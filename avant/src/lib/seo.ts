import { siteConfig, type SocialLink } from "@/data/site-config";
import { LOCALES, localePath, OG_LOCALES, type Locale } from "@/i18n/config";
import { getSite, type Site } from "@/i18n/site";

/** Absolute address of a page, with the trailing slash the static export serves. */
export function pageUrl(path: string, siteUrl: string = siteConfig.siteUrl): string {
  return new URL(path.endsWith("/") ? path : `${path}/`, siteUrl).href;
}

/** The page's own address plus the same page in every language. Takes the English path. */
export function pageAlternates(locale: Locale, path: string): { canonical: string; languages: Record<string, string> } {
  const translations = LOCALES.map((l) => [l, localePath(l, path)] as const);
  return { canonical: localePath(locale, path), languages: { ...Object.fromEntries(translations), "x-default": path } };
}

/** Structured data for search engines. Only facts the site itself states; profiles appear once they're configured. */
export function studioJsonLd({ locale, ui }: Site = getSite("en")): string {
  const socials: readonly SocialLink[] = siteConfig.socials;
  const profiles = socials.flatMap(({ id, href }) => (href && id !== "email" ? [href] : []));
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.shortName,
    url: pageUrl(localePath(locale, "/")),
    description: ui.meta.description,
    address: { "@type": "PostalAddress", addressLocality: "Brooklyn", addressRegion: "NY", addressCountry: "US" },
    ...(profiles.length > 0 && { sameAs: profiles }),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** src/app/opengraph-image.jpg. Its English description is also in the alt.txt next to it. */
const SHARE_IMAGE = { url: "/opengraph-image.jpg", width: 1200, height: 630 };

/**
 * Link preview for a page with its own title. A page that sets openGraph replaces the layout's
 * whole block, picture included, so the shared parts are added back here.
 */
export function sharePreview(
  { title, description, path }: { title: string; description: string; path: string },
  { locale, ui }: Site = getSite("en"),
) {
  const images = [{ ...SHARE_IMAGE, alt: ui.meta.shareImageAlt }];
  return {
    openGraph: { type: "website" as const, locale: OG_LOCALES[locale], siteName: siteConfig.shortName, title, description, url: path, images },
    twitter: { card: "summary_large_image" as const, title, description, images },
  };
}
