import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { examples } from "@/data/examples";
import { siteConfig } from "@/data/site-config";
import { pageUrl, sharePreview, studioJsonLd } from "@/lib/seo";

describe("search engine files", () => {
  it("builds page addresses the way the static export serves them", () => {
    expect(pageUrl("/", "https://milo.example")).toBe("https://milo.example/");
    expect(pageUrl("/work/nypl", "https://milo.example/")).toBe("https://milo.example/work/nypl/");
  });

  it("lists every example and leaves out the page that is not indexed", () => {
    const urls = sitemap().map((e) => e.url);
    for (const e of examples) expect(urls).toContain(pageUrl(`/work/${e.slug}`));
    expect(urls).toContain(pageUrl("/"));
    expect(urls.some((u) => u.includes("archive"))).toBe(false);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("points robots at the sitemap", () => {
    expect(robots().sitemap).toBe(new URL("/sitemap.xml", siteConfig.siteUrl).href);
  });

  it("describes the studio without inventing contacts, and can't close its own script tag", () => {
    const data = JSON.parse(studioJsonLd());
    expect(data).toMatchObject({ "@type": "ProfessionalService", name: siteConfig.shortName });
    expect(data).not.toHaveProperty("telephone");
    expect(data.sameAs).toBeUndefined();
    expect(studioJsonLd()).not.toContain("<");
  });

  it("keeps the share image on pages that write their own preview", () => {
    const { openGraph, twitter } = sharePreview({ title: "T", description: "D", path: "/work/nypl" });
    expect(openGraph).toMatchObject({ title: "T", description: "D", url: "/work/nypl", siteName: siteConfig.shortName });
    expect(twitter).toMatchObject({ card: "summary_large_image", title: "T" });
    expect(openGraph.images).toEqual([expect.objectContaining({ url: "/opengraph-image.jpg", width: 1200, height: 630 })]);
    expect(existsSync("src/app/opengraph-image.jpg")).toBe(true);
    expect(openGraph.images[0].alt).toBe(readFileSync("src/app/opengraph-image.alt.txt", "utf8"));
  });
});
