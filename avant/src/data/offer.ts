/**
 * What the studio sells: two products, nothing else.
 *
 * Prices and durations are deliberately absent: the owner sets them per project.
 * Business promises (ownership, editing, remote work) live here, in one place, so they are easy to
 * check and change. Offer ids match the brief's service ids so `/client-brief?service=<id>` preselects.
 */
import type { ArtworkId } from "./art";

export type OfferId = "redesign" | "build";

/** Redesign is proven by the case slider; a build from scratch starts from Malevich's zero. */
export type OfferVisual = { kind: "case" } | { kind: "art"; art: ArtworkId; note: string };

export type Offer = {
  id: OfferId;
  number: string;
  name: string;
  promise: string;
  /** "This is for you if…" */
  signs: string[];
  /** "You get…" */
  deliverables: string[];
  cta: string;
  visual: OfferVisual;
};

export const offers: Offer[] = [
  {
    id: "redesign",
    number: "01",
    name: "Redesign",
    promise: "Keep what works. Rebuild what doesn't.",
    signs: [
      "The site looks older than the business.",
      "On a phone, nobody finds the order or booking button.",
      "It's slow, or you can't change a price without calling someone.",
    ],
    deliverables: [
      "Review of the current site: what customers try to do and where they give up",
      "New design, phone first, in your brand",
      "Rebuilt on a fast, modern stack",
      "Content moved over, old links redirected so search traffic stays",
      "Launch and handoff",
    ],
    cta: "Start a redesign",
    visual: { kind: "case" },
  },
  {
    id: "build",
    number: "02",
    name: "From scratch",
    promise: "A blank page, built properly.",
    signs: [
      "There's no site yet, just an Instagram or a map pin.",
      "You've outgrown a template or a site builder.",
      "You need something custom: booking, ordering, a store, a client area.",
    ],
    deliverables: [
      "Site structure and what each page has to say",
      "Design from a blank page",
      "Development with a CMS, so you edit text, photos and prices yourself",
      "Domain, hosting, analytics and search basics set up",
      "Launch and handoff",
    ],
    cta: "Start from scratch",
    visual: {
      kind: "art",
      art: "black-square",
      note: "For Malevich this square was “the zero of form”: nothing borrowed, everything decided. Every build starts there.",
    },
  },
];

export const unsure = {
  title: "Not sure which one?",
  body: "Send what you have, or a sentence about what you need. We'll tell you which one makes sense, even if the answer is to keep your current site.",
  cta: "Ask us",
} as const;

/** What one team covers end to end. */
export const capabilities = [
  {
    id: "design",
    title: "Design",
    items: ["Phone-first layouts", "Type, color and component system", "Clickable prototype before any code", "Page copy structured to sell"],
  },
  {
    id: "code",
    title: "Code",
    items: [
      "Next.js, React and TypeScript",
      "Fast on a real phone on a real network",
      "Accessible: keyboard, contrast, screen readers",
      "Booking, ordering, payments and forms wired in",
    ],
  },
  {
    id: "launch",
    title: "Launch & after",
    items: ["Domain, hosting and SSL", "Search basics: metadata, sitemap, redirects", "Analytics you can read", "You own the code, the files and the accounts"],
  },
] as const;

export const process = [
  { step: "01", title: "Brief", body: "Two minutes on the brief page. What you have, or don't, and what the site has to do." },
  { step: "02", title: "Call & quote", body: "A short call, then a fixed scope, price and dates in writing. No work starts before you agree." },
  { step: "03", title: "Design", body: "One clear direction as a clickable prototype on your phone. You review, we refine." },
  { step: "04", title: "Build & launch", body: "Code, content, testing on real devices, launch. Then the keys are yours." },
] as const;

export const faq = [
  {
    q: "How much does it cost?",
    a: "It depends on how many pages there are and what the site has to do: a menu and hours, or booking and payments. After the brief and a short call you get a fixed price for a fixed scope, in writing, before any work starts.",
  },
  {
    q: "How long does it take?",
    a: "It depends on scope too. The quote comes with dates for each step, so you know when you'll see the prototype and when the site goes live.",
  },
  {
    q: "Redesign or from scratch: which do I need?",
    a: "If your site has content and search traffic worth keeping, a redesign. If it's a template you've outgrown, or there's nothing yet, from scratch. Pick “not sure” in the brief and we'll tell you.",
  },
  {
    q: "Will a redesign hurt my Google ranking?",
    a: "Not if it's done right. We keep your URLs, or redirect every old one to its new page, so search engines and bookmarks keep working.",
  },
  {
    q: "Can I edit the site myself?",
    a: "Yes. Text, photos, menus, prices and hours live in a CMS you can edit without us.",
  },
  {
    q: "Who owns the site?",
    a: "You do: the code, the design files, the domain and the accounts.",
  },
  {
    q: "Do you only work in New York?",
    a: "We're in Brooklyn and like to walk into the shop when we can, but we work with businesses anywhere.",
  },
] as const;
