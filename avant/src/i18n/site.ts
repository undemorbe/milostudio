/**
 * The whole site in one language: src/data for facts, files and links, plus the words for `locale`.
 * Pages take a `Site` and never pick between languages themselves.
 */
import { artworks, type Artwork, type ArtworkId } from "@/data/art";
import { getActiveCase, type CaseStudy, type CaseVisual } from "@/data/cases";
import { examples, type Example } from "@/data/examples";
import { studioPalette, theses, type Thesis } from "@/data/manifesto";
import { capabilities, faq, offers, process, unsure, type Offer, type OfferId } from "@/data/offer";
import { series } from "@/data/series";
import type { Locale, TranslatedLocale } from "./config";
import { de } from "./locales/de";
import { enUi } from "./locales/en";
import { fr } from "./locales/fr";
import { it } from "./locales/it";
import { ru } from "./locales/ru";
import { uk } from "./locales/uk";
import type { BeatId, CapabilityId, ContentText, ExampleSlug, TitledText, Translation, Ui, VisualText } from "./types";

export type Content = {
  offers: readonly Offer[];
  unsure: { title: string; body: string; cta: string };
  capabilities: readonly { id: CapabilityId; title: string; items: readonly string[] }[];
  process: readonly (TitledText & { step: string })[];
  faq: readonly { q: string; a: string }[];
  series: {
    name: string;
    pitch: string;
    promise: string;
    beats: readonly (TitledText & { id: BeatId })[];
    disclosure: string;
    casting: { title: string; body: string; cta: string };
  };
  episode: CaseStudy;
  examples: readonly Example[];
  artworks: readonly Artwork[];
  theses: readonly Thesis[];
  studioPalette: readonly { name: string; hex: string; from: string }[];
};

export type Site = { locale: Locale; ui: Ui; content: Content };

export const TRANSLATIONS: Record<TranslatedLocale, Translation> = { ru, uk, fr, de, it };

const ENGLISH: Content = {
  offers,
  unsure,
  capabilities,
  process,
  faq,
  series,
  episode: getActiveCase(),
  examples,
  artworks,
  theses,
  studioPalette,
};

const visual = (v: CaseVisual, text: VisualText): CaseVisual => ({ ...v, ...text });

const palette = (colors: { name: string; hex: string }[], names: string[]) => colors.map((c, i) => ({ ...c, name: names[i] }));

function translateExample(e: Example, t: ContentText["examples"][ExampleSlug]): Example {
  return {
    ...e,
    about: t.about,
    title: t.title,
    summary: t.summary,
    source: { ...e.source, label: t.sourceLabel },
    observed: t.observed,
    before: visual(e.before, t.before),
    after: visual(e.after, t.after),
    changes: t.changes,
    palette: palette(e.palette, t.palette),
    decisions: t.decisions,
    stack: t.stack,
    sample: t.sample,
  };
}

function translateEpisode(study: CaseStudy, t: ContentText["episode"]): CaseStudy {
  const { title, neighborhood, status, summary, disclosure, decisions, website, share } = t;
  return {
    ...study,
    title,
    neighborhood,
    status,
    summary,
    disclosure,
    decisions,
    share,
    palette: palette(study.palette, t.palette),
    categories: study.categories.map((c) => ({
      ...c,
      label: website.label,
      before: visual(c.before, website.before),
      after: visual(c.after, website.after),
      changes: website.changes,
    })),
  };
}

/** Puts the words of `t` onto the English content. */
export function translateContent(en: Content, t: ContentText): Content {
  const translatedExamples = en.examples.map((e) => translateExample(e, t.examples[e.slug as ExampleSlug]));
  const bySlug = (slug: string) => translatedExamples.filter((e) => e.slug === slug);
  return {
    offers: en.offers.map((o) => ({
      ...o,
      ...t.offers[o.id],
      visual:
        o.visual.kind === "art"
          ? { ...o.visual, note: t.zeroNote }
          : o.visual.kind === "examples"
            ? { ...o.visual, examples: o.visual.examples.flatMap((e) => bySlug(e.slug)) }
            : o.visual,
    })),
    unsure: t.unsure,
    capabilities: en.capabilities.map((c) => ({ ...c, ...t.capabilities[c.id] })),
    process: en.process.map((p, i) => ({ ...p, ...t.process[i] })),
    faq: t.faq,
    series: {
      ...en.series,
      ...t.series,
      beats: en.series.beats.map((b) => ({ ...b, ...t.series.beats[b.id] })),
    },
    episode: translateEpisode(en.episode, t.episode),
    examples: translatedExamples,
    artworks: en.artworks.map((a) => ({ ...a, ...t.art[a.id] })),
    theses: en.theses.map((x, i) => ({ ...x, text: t.theses[i] })),
    studioPalette: en.studioPalette.map((c, i) => ({ ...c, ...t.studioPalette[i] })),
  };
}

export function getSite(locale: Locale): Site {
  if (locale === "en") return { locale, ui: enUi, content: ENGLISH };
  const { ui, content } = TRANSLATIONS[locale];
  return { locale, ui, content: translateContent(ENGLISH, content) };
}

export function artworkOf({ content }: Site, id: ArtworkId): Artwork {
  const found = content.artworks.find((a) => a.id === id);
  if (!found) throw new Error(`Artwork "${id}" is missing from data/art.ts`);
  return found;
}

export function exampleOf({ content }: Site, slug: string): Example {
  const found = content.examples.find((e) => e.slug === slug);
  if (!found) throw new Error(`Example "${slug}" is missing from data/examples.ts`);
  return found;
}

export function offerOf({ content }: Site, id: OfferId): Offer {
  const found = content.offers.find((o) => o.id === id);
  if (!found) throw new Error(`Offer "${id}" is missing from data/offer.ts`);
  return found;
}
