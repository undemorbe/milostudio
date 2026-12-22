import { siteConfig, type SocialLink } from "@/data/site-config";

/** Absolute address of a page, with the trailing slash the static export serves. */
export function pageUrl(path: string, siteUrl: string = siteConfig.siteUrl): string {
  return new URL(path.endsWith("/") ? path : `${path}/`, siteUrl).href;
}

/** Structured data for search engines. Only facts the site itself states; profiles appear once they're configured. */
export function studioJsonLd(): string {
  const socials: readonly SocialLink[] = siteConfig.socials;
  const profiles = socials.flatMap(({ id, href }) => (href && id !== "email" ? [href] : []));
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.shortName,
    url: pageUrl("/"),
    description: siteConfig.seo.description,
    address: { "@type": "PostalAddress", addressLocality: "Brooklyn", addressRegion: "NY", addressCountry: "US" },
    ...(profiles.length > 0 && { sameAs: profiles }),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Same picture and words as src/app/opengraph-image.jpg and its alt.txt. */
const SHARE_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "Milo Visual Lab: websites and apps, redrawn. A blue suspension bridge built from geometric blocks, with a small striped shopfront below.",
};

/**
 * Link preview for a page with its own title. A page that sets openGraph replaces the layout's
 * whole block, picture included, so the shared parts are added back here.
 */
export function sharePreview({ title, description, path }: { title: string; description: string; path: string }) {
  const images = [SHARE_IMAGE];
  return {
    openGraph: { type: "website" as const, siteName: siteConfig.shortName, title, description, url: path, images },
    twitter: { card: "summary_large_image" as const, title, description, images },
  };
}
