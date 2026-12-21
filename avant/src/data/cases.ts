/**
 * Case studies. Adding episode #02 = add an entry here (+ its mockups or images).
 * Components never hardcode a case; they receive a CaseStudy.
 */
export type VoteChoice = "yes" | "skip";

/** A visual is either a coded mockup (registered in components/cases/mockups) or an image file. */
export type CaseVisual =
  | { kind: "mockup"; id: string; alt: string; caption: string }
  | { kind: "image"; src: string; alt: string; caption: string; width: number; height: number };

export type CaseCategory = {
  id: "website" | "merch";
  label: string;
  before: CaseVisual;
  after: CaseVisual;
  /** What changed, in plain words. */
  changes: string[];
};

export type CaseStudy = {
  id: string;
  number: string;
  business: string;
  title: string;
  neighborhood: string;
  status: string;
  summary: string;
  disclosure: string;
  palette: { name: string; hex: string }[];
  decisions: { title: string; body: string }[];
  categories: CaseCategory[];
  votePrompt: string;
  voteOptions: { id: VoteChoice; label: string }[];
  share: { title: string; description: string };
};

export const cases: CaseStudy[] = [
  {
    id: "01-shelskys",
    number: "#01",
    business: "Shelsky's of Brooklyn",
    title: "A BROOKLYN CLASSIC, REIMAGINED.",
    neighborhood: "Carroll Gardens, Brooklyn",
    status: "INDEPENDENT CONCEPT REDESIGN",
    summary:
      "An iconic Brooklyn appetizing deli with a neighborhood soul. We imagined a refreshed mobile experience and a small merch capsule that feels current without losing what makes the place special.",
    disclosure:
      "Independent, speculative concept made by Milo Visual Lab for portfolio and storytelling. Not commissioned, approved or endorsed by Shelsky's of Brooklyn. The 'before' panels are a generic illustration of a typical older small-business site, not a capture of Shelsky's actual website.",
    palette: [
      { name: "Lox", hex: "#E8846B" },
      { name: "Butcher paper", hex: "#F3EBDD" },
      { name: "Counter navy", hex: "#1D2A44" },
      { name: "Sign red", hex: "#B3362B" },
      { name: "Dill", hex: "#5E7A4F" },
    ],
    decisions: [
      {
        title: "The counter comes first",
        body: "On a phone, people want three things: what's in the case today, the hours, and a way to order. Those sit above the fold. The story of the shop is one scroll away, not a wall of text up top.",
      },
      {
        title: "Type borrowed from the deli case",
        body: "Condensed capitals like the price cards and window lettering of old appetizing counters, set against a quiet text face. It reads as Brooklyn without copying anyone's logo.",
      },
      {
        title: "Butcher paper, navy, one red",
        body: "Warm paper as the base, counter navy for structure and a single sign-red for anything you tap. Lox pink shows up only on food, where it belongs.",
      },
      {
        title: "Merch people would actually wear",
        body: "A tote and a crewneck that look like something you'd buy at the counter, not conference swag. Small type, a hand-drawn bagel, the neighborhood name.",
      },
    ],
    categories: [
      {
        id: "website",
        label: "WEBSITE",
        before: {
          kind: "mockup",
          id: "deli-web-before",
          alt: "Illustration of a typical older small-business website on a phone: tiny text, a large photo slider, menu as a PDF link and the order button buried at the bottom.",
          caption: "Illustration: a typical older deli site, not Shelsky's actual website.",
        },
        after: {
          kind: "mockup",
          id: "deli-web-after",
          alt: "Concept mobile homepage on butcher-paper cream: condensed red headline, today's case list with prices, opening hours and a large Order pickup button.",
          caption: "Concept: mobile homepage and menu, by Milo Visual Lab.",
        },
        changes: [
          "Order pickup and today's hours sit in the first screen.",
          "Menu is a real, searchable page instead of a PDF.",
          "One red for actions, so the next tap is always obvious.",
        ],
      },
      {
        id: "merch",
        label: "MERCH & PACKAGING",
        before: {
          kind: "mockup",
          id: "deli-merch-before",
          alt: "Illustration of generic deli packaging: a plain white cup and a brown paper bag with a sticker label.",
          caption: "Illustration: generic takeaway packaging, not Shelsky's actual packaging.",
        },
        after: {
          kind: "mockup",
          id: "deli-merch-after",
          alt: "Concept merch capsule: cream coffee cup with navy band and red lettering, a canvas tote with a hand-drawn bagel and the words Carroll Gardens.",
          caption: "Concept: cup, tote and deli wrap, by Milo Visual Lab.",
        },
        changes: [
          "A cup band and wrap that work at any size, from sticker to storefront.",
          "A tote people carry outside the neighborhood, so the shop travels with them.",
          "Same two typefaces and palette as the website, so it reads as one shop.",
        ],
      },
    ],
    votePrompt: "SHOULD THIS CONCEPT MAKE THE CUT?",
    voteOptions: [
      { id: "yes", label: "🔥 YES, DROP IT" },
      { id: "skip", label: "SKIP" },
    ],
    share: {
      title: "Shelsky's, reimagined — Milo Visual Lab #01",
      description:
        "An independent concept redesign of a Brooklyn appetizing classic: mobile site, menu and a small merch capsule. Vote on it.",
    },
  },
];

export const activeCaseId = "01-shelskys";

export function getCase(id: string): CaseStudy | undefined {
  return cases.find((c) => c.id === id);
}

export function getActiveCase(): CaseStudy {
  const found = getCase(activeCaseId);
  if (!found) throw new Error(`Active case "${activeCaseId}" is missing from cases.ts`);
  return found;
}

export const caseIds = cases.map((c) => c.id);
