import type { ArtworkId } from "@/data/art";
import type { VisualNotes } from "@/data/cases";
import type { OfferId } from "@/data/offer";
import type { enUi } from "./locales/en";

/** Interface copy. English sets the shape. */
export type Ui = typeof enUi;

export type VisualText = { alt: string; caption: string };
export type TitledText = { title: string; body: string };

export type ExampleText = {
  about: string;
  title: string;
  summary: string;
  sourceLabel: string;
  observed: string[];
  before: VisualText;
  after: VisualText;
  changes: string[];
  /** Color names, in the order of the English palette. */
  palette: string[];
  decisions: TitledText[];
  stack: { tools: string[]; body: string };
  sample: string;
};

export type ExampleSlug = "arngren" | "kalustyans" | "peter-pan" | "nypl";
export type CapabilityId = "design" | "code" | "launch";
export type BeatId = "pick" | "before" | "redesign" | "compare";

/**
 * The words of src/data in another language. Only words: hex values, links, files and ids stay in src/data,
 * so a translation can't break them. Lists follow the English order; tests/unit/i18n.test.ts checks the lengths.
 */
export type ContentText = {
  offers: Record<OfferId, { name: string; promise: string; signs: string[]; deliverables: string[]; cta: string }>;
  /** Wall label next to the Black Square in the "from scratch" offer. */
  zeroNote: string;
  unsure: { title: string; body: string; cta: string };
  capabilities: Record<CapabilityId, { title: string; items: string[] }>;
  process: TitledText[];
  faq: { q: string; a: string }[];
  series: {
    pitch: string;
    promise: string;
    beats: Record<BeatId, TitledText>;
    disclosure: string;
    casting: { title: string; body: string; cta: string };
  };
  episode: {
    title: string;
    neighborhood: string;
    status: string;
    summary: string;
    disclosure: string;
    palette: string[];
    decisions: TitledText[];
    website: { label: string; before: VisualText & { notes: VisualNotes }; after: VisualText; changes: string[] };
    share: { title: string; description: string };
  };
  examples: Record<ExampleSlug, ExampleText>;
  art: Record<ArtworkId, { title: string; artist: string; date: string; medium: string; collection: string; alt: string }>;
  theses: string[];
  studioPalette: { name: string; from: string }[];
};

export type Translation = { ui: Ui; content: ContentText };
