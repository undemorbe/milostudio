import type { MetadataRoute } from "next";
import { exampleHref, examples } from "@/data/examples";
import { LOCALES } from "@/i18n/config";
import { pageAlternates, pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** Every indexed page in every language. /archive is noindex, so it stays out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/active-jobs", "/client-brief", "/readme", ...examples.map(exampleHref)];
  return paths.flatMap((path) =>
    LOCALES.map((locale) => {
      const { canonical, languages } = pageAlternates(locale, path);
      const absolute = Object.entries(languages).map(([lang, href]) => [lang, pageUrl(href)]);
      return { url: pageUrl(canonical), alternates: { languages: Object.fromEntries(absolute) } };
    }),
  );
}
