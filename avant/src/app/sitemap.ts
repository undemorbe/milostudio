import type { MetadataRoute } from "next";
import { exampleHref, examples } from "@/data/examples";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** Every indexed page. /archive is noindex, so it stays out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/active-jobs", "/client-brief", "/readme", ...examples.map(exampleHref)];
  return paths.map((path) => ({ url: pageUrl(path) }));
}
