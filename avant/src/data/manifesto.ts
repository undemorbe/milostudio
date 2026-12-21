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
    text: "Milo Visual Lab, Brooklyn. Websites for delis, bakeries and corner shops. Same job, new medium.",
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
