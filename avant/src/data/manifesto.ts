import type { ArtworkId } from "./art";
import type { Service } from "./services";

/**
 * Copy for the avant fork. Every historical line here was checked against museum or
 * collection sources before it went in; keep it that way. No claims about real shops.
 */

export type Thesis = { year: string; text: string };

/** "The avant-garde always worked for shops." */
export const theses: Thesis[] = [
  {
    year: "1915",
    text: "Malevich hangs Black Square high in the corner of a Petrograd gallery, the spot where an icon hangs in a Russian home. Design starts from zero.",
  },
  {
    year: "1923",
    text: "Malevich designs a teapot for the State Porcelain Factory. Mayakovsky writes and Rodchenko draws ads for Moscow's stores; they sign them “advertising constructors.”",
  },
  {
    year: "1924",
    text: "Lyubov Popova designs printed cotton for a Moscow textile factory. Art by the meter, worn to work.",
  },
  {
    year: "1924",
    text: "Kurt Schwitters opens an ad agency in Hanover. Clients: Pelikan ink, Bahlsen biscuits and, later, the city itself.",
  },
  {
    year: "2026",
    text: "Milo, 19, Williamsburg. Delis, bakeries, corner shops. Same job, new block.",
  },
];

/** Each service hangs next to a painting that already did that job. */
export type Work = { service: Service["id"]; art: ArtworkId; shape: "frame" | "circle" | "slant"; why: string };

export const works: Work[] = [
  {
    service: "website",
    art: "proun-99",
    shape: "frame",
    why: "Lissitzky called his Prouns the station where you change from painting to architecture. A website is architecture you scroll.",
  },
  {
    service: "merch",
    art: "red-bonbon",
    shape: "circle",
    why: "Schwitters glued wrappers, tickets and labels into pictures. Packaging was always art. Most of it just gets thrown away; we design the kind people keep.",
  },
  {
    service: "identity",
    art: "airplane-flying",
    shape: "slant",
    why: "A few rectangles, four colors and one rule about how they move. Malevich called it Suprematism. We call it a brand guide.",
  },
];

/** The site's own palette, named after Milo. Shown in the statement. */
export const studioPalette = [
  { name: "Beanie gesso", hex: "#EEE7D7", from: "Cream knit beanie" },
  { name: "Klein tag", hex: "#1F2BFF", from: "Cobalt bag tag" },
  { name: "Sweater viridian", hex: "#08664A", from: "Green wool sweater" },
  { name: "Black square", hex: "#0C0C0D", from: "Malevich, 1915" },
  { name: "Wedge red", hex: "#FF3B12", from: "Anything you can press" },
] as const;
