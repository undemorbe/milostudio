import type { Metadata } from "next";
import { exampleHref, type Example } from "@/data/examples";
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

/** Metadata for a public copy of the site, which must not compete with the real one. scripts/build-pages.sh sets the variable. */
export function indexing(env: Readonly<Record<string, string | undefined>> = process.env): Pick<Metadata, "robots"> {
  return env.SITE_NOINDEX === "1" ? { robots: { index: false } } : {};
}

/** JSON-LD for a script tag. Escaping "<" keeps the text from closing the tag. */
function jsonLd(data: Record<string, unknown>): string {
  return JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
}

/** One address for the studio in every language, so other blocks can point at it. */
const STUDIO = { "@id": `${pageUrl("/")}#studio` };

/** Structured data for search engines. Only facts the site itself states; profiles appear once they're configured. */
export function studioJsonLd({ locale, ui, content }: Site = getSite("en")): string {
  const socials: readonly SocialLink[] = siteConfig.socials;
  const profiles = socials.flatMap(({ id, href }) => (href && id !== "email" ? [href] : []));
  return jsonLd({
    "@type": "ProfessionalService",
    ...STUDIO,
    name: siteConfig.shortName,
    url: pageUrl(localePath(locale, "/")),
    description: ui.meta.description,
    image: new URL(SHARE_IMAGE.url, siteConfig.siteUrl).href,
    address: { "@type": "PostalAddress", addressLocality: "Brooklyn", addressRegion: "NY", addressCountry: "US" },
    makesOffer: content.offers.map(({ name, promise }) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name, description: promise },
    })),
    ...(profiles.length > 0 && { sameAs: profiles }),
  });
}

/** The site itself, for the home page: search engines take the site name from here. */
export function websiteJsonLd({ locale }: Site): string {
  return jsonLd({
    "@type": "WebSite",
    name: siteConfig.shortName,
    url: pageUrl(localePath(locale, "/")),
    inLanguage: locale,
    publisher: STUDIO,
  });
}

/** Breadcrumbs for a page under the home page. Takes the English path. */
export function pageJsonLd({ title, path }: { title: string; path: string }, { locale }: Site): string {
  const trail = [
    { name: siteConfig.shortName, path: "/" },
    { name: title, path },
  ];
  return jsonLd({
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: step.name,
      item: pageUrl(localePath(locale, step.path)),
    })),
  });
}

/** A redesign example: the studio's own concept, based on someone else's public site or app. */
export function exampleJsonLd(example: Example, { locale }: Site): string {
  return jsonLd({
    "@type": "CreativeWork",
    name: example.title,
    description: example.summary,
    url: pageUrl(localePath(locale, exampleHref(example))),
    inLanguage: locale,
    creator: STUDIO,
    isBasedOn: example.source.url,
  });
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
