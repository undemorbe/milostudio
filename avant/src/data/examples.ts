/**
 * Redesign examples: real brands whose public site or app has room to grow, redrawn by the studio unasked.
 * They are concepts, not client work, and every page says so. Facts about the originals come from the public
 * page in `source` on the day in `source.seen`; check them again before changing the copy.
 */
import type { CaseVisual } from "./cases";

export type Example = {
  slug: string;
  business: string;
  kind: "website" | "app";
  /** What it is and where, in a few words. */
  about: string;
  title: string;
  summary: string;
  source: { url: string; label: string; seen: string };
  /** What we saw in the original. Facts only. */
  observed: string[];
  before: CaseVisual;
  after: CaseVisual;
  changes: string[];
  palette: { name: string; hex: string }[];
  decisions: { title: string; body: string }[];
  /** How the studio would build it. */
  stack: { tools: string[]; body: string };
  /** What in the "after" is invented to fill the screens. */
  sample: string;
};

const SEEN = "2026-12-22";

export const examples: readonly Example[] = [
  {
    slug: "arngren",
    business: "Arngren",
    kind: "website",
    about: "Electric vehicles and gadgets, Norway",
    title: "Six hundred links, one clear road.",
    summary:
      "Arngren sells things you can't help but want: electric fat bikes, three-wheeled cabin mopeds, remote-control tanks. Its home page shows all of them at once. We gave the best one the whole road and sorted the rest by a question buyers really have.",
    source: { url: "https://www.arngren.net/", label: "arngren.net", seen: SEEN },
    observed: [
      "611 links and 417 images on the home page alone.",
      "No mobile viewport: a phone gets the full desktop page, shrunk until the text is unreadable.",
      "Product boxes of different sizes run into each other, so it's hard to tell which price belongs to what.",
      "Some 45 categories sit in one long list on the left.",
    ],
    before: {
      kind: "mockup",
      id: "arngren-before",
      alt: "Schematic drawing of a crowded store page: a long column of blue links and dozens of overlapping product boxes with red prices.",
      caption: "Our schematic drawing of the home page as we saw it. Not a screenshot.",
    },
    after: {
      kind: "mockup",
      id: "arngren-after",
      alt: "Concept home page in Norwegian: an orange electric fat bike on a pale blue road with the headline Kjør elektrisk, a price, a license filter and four product cards.",
      caption: "Concept home page by Milo Visual Lab, in Norwegian like the original.",
    },
    changes: [
      "One product gets the first screen. The bike is modeled and rendered by us in 3D.",
      "A filter asks what you're allowed to drive: no license, from 16, for kids.",
      "Search and the phone number stay at the top of every page.",
      "Seven categories instead of a wall of links.",
    ],
    palette: [
      { name: "Fjord", hex: "#CFE0E8" },
      { name: "Wet road", hex: "#10212B" },
      { name: "Warning orange", hex: "#FF5A1F" },
      { name: "Snow", hex: "#F7FAFB" },
      { name: "Moss", hex: "#4D6B57" },
    ],
    decisions: [
      {
        title: "Sort by license, not by gadget",
        body: "In Norway the first question about a cabin moped isn't the battery, it's who may drive it. That answer turns a huge catalog into a short list.",
      },
      {
        title: "Keep the abundance, lose the noise",
        body: "The range is what makes the shop loved. Everything is still a tap away, but each product gets one picture, one name, one price.",
      },
      {
        title: "Colors from the roadside",
        body: "Pale fjord blue, wet asphalt and the orange of a safety vest. Orange means one thing: buy.",
      },
      {
        title: "Prices stay loud",
        body: "Big prices are part of the shop's voice, so they stay the largest thing on every card. They just stop shouting over each other.",
      },
    ],
    stack: {
      tools: ["Next.js", "TypeScript", "Headless store"],
      body: "Product pages built ahead of time so they open instantly, a store backend the owner can edit, and redirects from every old address.",
    },
    sample: "Product names and prices are the ones on arngren.net on the day we looked. License tags are examples. Drawings of the vehicles are ours.",
  },
  {
    slug: "kalustyans",
    business: "Kalustyan's",
    kind: "website",
    about: "Spice shop, Lexington Avenue, New York",
    title: "Walk in through the spice counter.",
    summary:
      "A Manhattan landmark with thousands of ingredients opens online with two photos and the words “click here”. We put the shop's best feature, the counter itself, on the first screen and made every bin a door.",
    source: { url: "https://kalustyans.com/", label: "kalustyans.com", seen: SEEN },
    observed: [
      "The home page is a fork: two photos, each with a “click here”, leading to two other websites.",
      "The headline is a picture of text. On a phone it is cut off mid-word.",
      "No address, hours or product as text anywhere on the page.",
      "None of the four images has a description for screen readers.",
    ],
    before: {
      kind: "mockup",
      id: "kalustyan-before",
      alt: "Schematic drawing of a splash page: a band of spice colors, a large headline and two photo panels, each with a click here link.",
      caption: "Our schematic drawing of the home page as we saw it. Not a screenshot.",
    },
    after: {
      kind: "mockup",
      id: "kalustyan-after",
      alt: "Concept home page: the question What are you cooking? with a search field, next to twelve steel bins of spices, rice and beans seen from above, each with a shelf tag.",
      caption: "Concept home page by Milo Visual Lab.",
    },
    changes: [
      "The counter is the menu: tap a bin, land on that shelf.",
      "Search starts from the dish, not the product code.",
      "Shop and wholesale live on one site, one click apart.",
      "The address is on the first screen, as real text.",
    ],
    palette: [
      { name: "Turmeric", hex: "#E3A008" },
      { name: "Paprika", hex: "#B8341B" },
      { name: "Sumac", hex: "#6E1E2A" },
      { name: "Cardamom", hex: "#8A9A5B" },
      { name: "Nigella", hex: "#1C1714" },
    ],
    decisions: [
      {
        title: "The product is the interface",
        body: "Few shops have a stock this beautiful. Twelve bins do the job of a category menu, and you recognize turmeric faster than you read it.",
      },
      {
        title: "Ask what's for dinner",
        body: "Home cooks search for biryani, chefs search for De Puy lentils. One field takes both.",
      },
      {
        title: "Shelf tags, not buttons",
        body: "The labels borrow the plain card tags pushed into a bin of rice. They keep the page a shop rather than an app.",
      },
      {
        title: "A photo we didn't have to take",
        body: "The counter is a 3D scene we modeled grain by grain. When the season changes, so can the bins.",
      },
    ],
    stack: {
      tools: ["Next.js", "TypeScript", "Search index"],
      body: "One storefront for retail and wholesale, search that understands dishes and other spellings, and a CMS for the counter.",
    },
    sample: "Prices are the ones we saw in the shop's online store on the day we looked. The bins are our own 3D render.",
  },
  {
    slug: "peter-pan",
    business: "Peter Pan Bus Lines",
    kind: "app",
    about: "Intercity buses, Northeast US",
    title: "The right day, checked twice.",
    summary:
      "A bus ticket has one detail that must never be wrong: the date. We rebuilt booking around it, with days big enough for a thumb, a last look before you pay and a live bus on the day.",
    source: {
      url: "https://apps.apple.com/us/app/peter-pan-bus-lines/id1488801121",
      label: "App Store listing",
      seen: SEEN,
    },
    observed: [
      "Rated 1.6 out of 5 on the US App Store. That's from only 15 ratings, so a hint, not a verdict.",
      "One reviewer picked the wrong day because the dates sit so close together, saw no summary before paying, and was charged to move the trip.",
      "The booking screen is a form with radio buttons; half of it is empty.",
      "Live tracking exists, but it opens as a list. The map is one more tap away.",
    ],
    before: {
      kind: "mockup",
      id: "peter-pan-before",
      alt: "Schematic drawing of three app screens: a booking form with radio buttons, a dense calendar and a list of buses.",
      caption: "Our schematic drawing based on the store screenshots and reviews. Not a screenshot.",
    },
    after: {
      kind: "mockup",
      id: "peter-pan-after",
      alt: "Three concept app screens: choosing a day from large date tiles, a check before you pay screen with the date in huge type, and a live bus approaching the stop.",
      caption: "Concept app by Milo Visual Lab.",
    },
    changes: [
      "Day tiles as wide as a thumb, with the weekday spelled out.",
      "“Check before you pay”: the date in the largest type of the whole app.",
      "On travel day the app opens on your bus, not on a search form.",
      "Boarding pass, gate and arrival on one screen.",
    ],
    palette: [
      { name: "Coach green", hex: "#0B7A3B" },
      { name: "Night route", hex: "#0A2A1B" },
      { name: "Headlight", hex: "#FFF3C9" },
      { name: "Curb", hex: "#EEF2EC" },
      { name: "Tail light", hex: "#D7372B" },
    ],
    decisions: [
      {
        title: "Design for the expensive mistake",
        body: "Most screens can be a little wrong. The date can't: a wrong tap costs money. So it gets space when you choose it and a full stop before you pay.",
      },
      {
        title: "Two modes, one app",
        body: "Before the trip you're shopping. On the day you're standing at a curb. The app knows which one it is and opens on that.",
      },
      {
        title: "Headlight on dark",
        body: "Tracking turns the lights down: dark green, one warm beam where the bus is. It reads at a night stop and saves the battery.",
      },
      {
        title: "Native where it counts",
        body: "The pass belongs in Apple Wallet and Google Wallet, and the countdown on the lock screen. That's a reason to write it twice.",
      },
    ],
    stack: {
      tools: ["Swift", "SwiftUI", "Kotlin", "Jetpack Compose"],
      body: "Two native apps with one design: Live Activities and Wallet on iPhone, an ongoing notification and Google Wallet on Android.",
    },
    sample: "Times, fares, gate and booking code are made up to fill the screens.",
  },
  {
    slug: "nypl",
    business: "The New York Public Library",
    kind: "app",
    about: "Public library, New York",
    title: "Your book is ready. Start there.",
    summary:
      "The library app greets you with a logo and six icons. We opened it on what you came for: the book waiting at your branch, the one due on Friday and the card you scan at the desk.",
    source: {
      url: "https://apps.apple.com/us/app/new-york-public-library-nypl/id1474533999",
      label: "App Store listing",
      seen: SEEN,
    },
    observed: [
      "Rated 2.6 out of 5 on the US App Store, from 125 ratings.",
      "Home is a large logo and a grid of six icons. Nothing on it is about you.",
      "A parent with three library cards describes many steps to switch between them.",
      "The same review misses call numbers and availability in search results, and a saved home branch.",
    ],
    before: {
      kind: "mockup",
      id: "library-before",
      alt: "Schematic drawing of three app screens: a red banner over a grid of six icons, a list of search results and an account page with counters.",
      caption: "Our schematic drawing based on the store screenshots and reviews. Not a screenshot.",
    },
    after: {
      kind: "mockup",
      id: "library-after",
      alt: "Three concept app screens: a home screen with a book ready for pickup, a book page with copies by branch and call number, and a library card with a family switcher.",
      caption: "Concept app by Milo Visual Lab.",
    },
    changes: [
      "Home answers three questions: what's ready, what's due, where's my card.",
      "Call number and copies on the shelf, branch by branch, your branch first.",
      "Family cards sit side by side: swipe to switch.",
      "Renew in one tap, right on the due date.",
    ],
    palette: [
      { name: "Marble", hex: "#ECE8E1" },
      { name: "Ink", hex: "#1D1B1A" },
      { name: "Stamp red", hex: "#C3202F" },
      { name: "Reading lamp", hex: "#E8A33D" },
      { name: "Lampshade", hex: "#2F5D4A" },
    ],
    decisions: [
      {
        title: "Open on the reader, not the institution",
        body: "Everybody using the app knows whose app it is. The first screen belongs to their books.",
      },
      {
        title: "The shelf is information",
        body: "Whether it's in, where it stands and how far away that is: that decides if you walk over today. It sits above the description, not below it.",
      },
      {
        title: "A card for each kid",
        body: "Families borrow together. The cards stack like they do in a wallet, each in its own color.",
      },
      {
        title: "Type for people who read",
        body: "Titles are set in Literata, a typeface drawn for long reading on screens. Red is kept for things you can do.",
      },
    ],
    stack: {
      tools: ["Flutter", "Dart"],
      body: "One codebase for iPhone and Android. The app is lists, search and a barcode, so there's little to gain from writing it twice, and text scaling and translations are solved once.",
    },
    sample: "The reader, card numbers, due dates and availability are made up to fill the screens.",
  },
];

/** The same promise on every page: whose idea this was, and what the "before" picture is. */
export function exampleDisclosure({ business, kind, sample }: Pick<Example, "business" | "kind" | "sample">): string {
  return (
    `An independent concept made by Milo Visual Lab to show how we work. Not commissioned, approved or endorsed by ${business}. ` +
    `The “before” is our own schematic drawing of the public ${kind}, not a screenshot, and no logos are copied. ${sample}`
  );
}

export function getExample(slug: string): Example | undefined {
  return examples.find((e) => e.slug === slug);
}

/** The example after this one, starting over at the end. */
export function nextExample(slug: string): Example {
  return examples[(examples.findIndex((e) => e.slug === slug) + 1) % examples.length];
}

export const exampleHref = ({ slug }: Pick<Example, "slug">) => `/work/${slug}`;
