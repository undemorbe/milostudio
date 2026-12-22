import { Jost, Newsreader } from "next/font/google";

/*
 * Jost, drawn after Futura (1927), carries both the posters and the text: the geometry of the period
 * the paintings come from. It is one variable file, preloaded. The two exports differ only in how they load.
 */

/** Poster type. Waits for the real letters instead of flashing a fallback headline first. */
export const display = Jost({
  subsets: ["latin"],
  variable: "--font-display",
  display: "block",
});

/** Running text. Readable at once, even before the font arrives. */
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
