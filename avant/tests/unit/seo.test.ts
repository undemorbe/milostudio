import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { examples } from "@/data/examples";
import { siteConfig } from "@/data/site-config";
import { LOCALES } from "@/i18n/config";
import { exampleOf, getSite } from "@/i18n/site";
import { exampleJsonLd, indexing, pageJsonLd, pageUrl, sharePreview, studioJsonLd, websiteJsonLd } from "@/lib/seo";
import { commissionMetadata } from "@/views/CommissionPage";
import { exampleMetadata } from "@/views/ExamplePage";
import { exhibitMetadata } from "@/views/ExhibitPage";
import { shellMetadata } from "@/views/RootShell";
import { statementMetadata } from "@/views/StatementPage";

// next/font only works inside a Next build. The views need it to load; nothing here looks at the fonts.
vi.mock("next/font/google", () => {
  const font = () => ({ className: "", variable: "", style: {} });
  return { Archivo: font, Familjen_Grotesk: font, JetBrains_Mono: font, Jost: font, Karla: font, Literata: font, Newsreader: font, Rozha_One: font };
});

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

describe("structured data", () => {
  const studioId = JSON.parse(studioJsonLd())["@id"];

  it("lists the services the home page sells, without inventing prices", () => {
    const site = getSite("ru");
    const services = JSON.parse(studioJsonLd(site)).makesOffer.map((o: { itemOffered: object }) => o.itemOffered);
    expect(services).toEqual(site.content.offers.map((o) => ({ "@type": "Service", name: o.name, description: o.promise })));
    expect(studioJsonLd(site)).not.toContain("price");
  });

  it("is one studio in every language", () => {
    expect(studioId).toMatch(/\/#studio$/);
    for (const locale of LOCALES) expect(JSON.parse(studioJsonLd(getSite(locale)))["@id"]).toBe(studioId);
  });

  it("names the site and its publisher", () => {
    expect(JSON.parse(websiteJsonLd(getSite("fr")))).toMatchObject({
      "@type": "WebSite", name: siteConfig.shortName, url: pageUrl("/fr"), inLanguage: "fr", publisher: { "@id": studioId },
    });
  });

  it("shows where a page sits, in the page's own language", () => {
    const { itemListElement } = JSON.parse(pageJsonLd({ title: "Студия", path: "/readme" }, getSite("ru")));
    expect(itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: siteConfig.shortName, item: pageUrl("/ru") },
      { "@type": "ListItem", position: 2, name: "Студия", item: pageUrl("/ru/readme") },
    ]);
  });

  it("calls an example a concept by the studio, based on the real site", () => {
    const site = getSite("en");
    const example = exampleOf(site, "arngren");
    expect(JSON.parse(exampleJsonLd(example, site))).toMatchObject({
      "@type": "CreativeWork", url: pageUrl("/work/arngren"), creator: { "@id": studioId }, isBasedOn: example.source.url,
    });
  });
});

describe.each(LOCALES)("search results in %s", (locale) => {
  const site = getSite(locale);
  const shell = shellMetadata(site);
  const inner = [
    commissionMetadata(site),
    statementMetadata(site),
    exhibitMetadata(site),
    ...examples.map((e) => exampleMetadata(site, e.slug)),
  ];

  it("puts what the studio does before its name", () => {
    expect(site.ui.meta.title).toMatch(/\s— Milo Visual Lab$/);
    expect(site.ui.meta.title.length).toBeLessThanOrEqual(70);
  });

  it("gives every page its own title and description", () => {
    const pages = [{ title: site.ui.meta.title, description: site.ui.meta.description }, ...inner];
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
  });

  it("gives every page its own link preview", () => {
    for (const { openGraph, alternates } of inner) {
      expect(openGraph?.title).toBeTruthy();
      expect(openGraph?.title).not.toBe(site.ui.meta.shareTitle);
      expect(openGraph?.url).toBe(alternates?.canonical);
    }
  });

  it("has a short list of distinct keywords", () => {
    const { keywords } = site.ui.meta;
    expect(shell.keywords).toEqual(keywords);
    expect(new Set(keywords).size).toBe(keywords.length);
    expect(keywords.length).toBeLessThanOrEqual(10);
  });
});

describe("copies of the site", () => {
  it("stay out of search only when the build says so", () => {
    expect(indexing({})).toEqual({});
    expect(indexing({ SITE_NOINDEX: "1" })).toEqual({ robots: { index: false } });
  });
});
