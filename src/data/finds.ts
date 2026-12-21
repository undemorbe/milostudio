/**
 * Small discoveries on the block. Each one is a piece of how Milo works, told through an object
 * on the street rather than a feature list. Copy only: positions live in src/game/world.ts.
 * Keep these about Milo's own process. No claims about real shops, clients or results.
 */
export type FindId = "sketchbook" | "menu" | "tote" | "twin" | "cat" | "sticker";

export type Find = {
  id: FindId;
  title: string;
  body: string;
  /** Optional nudge toward a page. */
  cta?: { label: string; href: string };
};

export const finds: Find[] = [
  {
    id: "sketchbook",
    title: "A sketchbook on the stoop",
    body: "Page one is never the logo. It's the street: awnings, hand-painted hours, the color of the door. Identity work starts with what's already there.",
  },
  {
    id: "menu",
    title: "A paper menu taped to the glass",
    body: "Half the block still updates hours with tape. Menu, hours and a way to order, readable on a phone in the cold: that's the first screen Milo designs.",
    cta: { label: "See the website case", href: "/active-jobs" },
  },
  {
    id: "tote",
    title: "A deli tote on the handlebars",
    body: "Good merch leaves the shop and rides around the city. That's the brief for every merch capsule: something regulars want to carry, not a giveaway.",
  },
  {
    id: "twin",
    title: "A snowman in a cream beanie",
    body: "Someone built Milo a twin. The beanie gives it away. One recurring detail, a hat, a color, a tag, is how people spot a brand from across the street.",
  },
  {
    id: "cat",
    title: "The studio cat",
    body: "Runs the front window, ignores deadlines. Every shop has a detail like this that regulars would miss if it were gone. Milo finds it before touching anything.",
  },
  {
    id: "sticker",
    title: "A cobalt tag on the lamp post",
    body: "Milo leaves one on every project he finishes. Want the next one on your shop?",
    cta: { label: "Start a project", href: "/client-brief" },
  },
];

export const getFind = (id: string) => finds.find((f) => f.id === id) ?? null;
