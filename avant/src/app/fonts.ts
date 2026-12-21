import { Anybody, Jost, Newsreader } from "next/font/google";

/** Poster type. Its width axis (50–150) is pushed to both extremes, often inside one headline. */
export const display = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});

/** Text face drawn after Futura (1927): the geometry of the period the paintings come from. */
export const text = Jost({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

/** Museum wall-label italic. */
export const caption = Newsreader({
  subsets: ["latin"],
  style: ["italic"],
  axes: ["opsz"],
  variable: "--font-caption",
  display: "swap",
});
