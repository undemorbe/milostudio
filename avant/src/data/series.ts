/**
 * The studio's own show: every episode is one public redesign. It is the portfolio and the funnel,
 * so the site links every case to its episode and every episode back to "start a project".
 *
 * `name` is a placeholder until the show has a final title: change it here, nowhere else.
 * Episodes come from data/cases.ts (one case = one episode); this file adds only show-level copy.
 */
export const series = {
  name: "Milo Redesigns",
  pitch: "Every episode, Milo picks one local business and redesigns its website on camera.",
  promise: "You see the old site, the thinking and the new one. Nothing hidden behind a portfolio grid.",
  beats: [
    { id: "pick", title: "Pick a shop", body: "A deli, a bakery, a corner store worth saving." },
    { id: "before", title: "Show the site as it is", body: "What a customer sees on a phone, honestly." },
    { id: "redesign", title: "Redesign on camera", body: "Structure, type, color, the order button." },
    { id: "compare", title: "Put them side by side", body: "Flip between the old site and the new one, and judge for yourself." },
  ],
  disclosure: "Episodes are independent concepts unless we say a business is a client. No partnership or endorsement is implied.",
  casting: {
    title: "Your business in the next episode",
    body: "Run a shop with a site that deserves better, or none at all? Apply in the brief: tick “Feature us in the series”.",
    cta: "Apply for an episode",
  },
} as const;

/** Brief link that preselects the series checkbox. */
export const seriesBriefHref = "/client-brief?series=1";
