/**
 * What the studio sells. No prices on purpose: the owner sets them later.
 * To show prices, add `from?: string` per service and render it in ServicesSection.
 */
export type Service = {
  id: "website" | "merch" | "identity";
  code: string;
  title: string;
  body: string;
  deliverables: string[];
};

export const services: Service[] = [
  {
    id: "website",
    code: "SVC_01",
    title: "Website redesign",
    body: "A site that works on the phone in your customer's hand: menu, hours, ordering and the story of the place, in that order.",
    deliverables: ["Mobile-first design", "Menu / product pages", "Order or booking entry points", "Built and launched"],
  },
  {
    id: "merch",
    code: "SVC_02",
    title: "Merch & packaging",
    body: "Cups, bags, wraps, totes and hoodies your regulars actually want to carry around the city.",
    deliverables: ["Packaging system", "Merch capsule (2–4 pieces)", "Print-ready files", "Supplier-friendly specs"],
  },
  {
    id: "identity",
    code: "SVC_03",
    title: "Visual identity",
    body: "Logo refresh, type, color and signage rules that keep what people love about your shop and fix what's tired.",
    deliverables: ["Logo + wordmark refresh", "Type and color system", "Window and sign lettering", "One-page brand guide"],
  },
];

export const process = [
  { step: "01", title: "Send the basics", body: "Two minutes in the client brief. Name, link, what you need." },
  { step: "02", title: "Milo visits", body: "We look at your shop, your street and your current materials, in person when we can." },
  { step: "03", title: "Concept", body: "One clear direction with mockups, like the Shelsky's case. Not twelve options." },
  { step: "04", title: "Build & hand off", body: "Files, site and print specs you own. Optional: your shop gets its own episode." },
] as const;
