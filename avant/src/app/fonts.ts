import { Jost, Literata, Newsreader } from "next/font/google";
import type { Locale } from "@/i18n/config";

/*
 * Jost, drawn after Futura (1927), carries both the posters and the text: the geometry of the period
 * the paintings come from. It is one variable file, preloaded. The two instances differ only in how they load.
 */

/** Poster type. Waits for the real letters instead of flashing a fallback headline first. */
const display = Jost({
  subsets: ["latin"],
  variable: "--font-display",
  display: "block",
});

/** Running text. Readable at once, even before the font arrives. */
const text = Jost({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

/** Museum wall-label italic. */
const caption = Newsreader({
  subsets: ["latin"],
  style: ["italic"],
  axes: ["opsz"],
  variable: "--font-caption",
  display: "swap",
});

/** The same italic for Russian and Ukrainian: Newsreader has no Cyrillic. Loads only on those pages. */
const captionCyrillic = Literata({
  subsets: ["cyrillic"],
  style: ["italic"],
  axes: ["opsz"],
  variable: "--font-caption",
  display: "swap",
  preload: false,
});

export const captionFont = (locale: Locale) => (locale === "ru" || locale === "uk" ? captionCyrillic : caption);

/** Classes for <html> that define all three font variables. */
export const fontVariables = (locale: Locale) => `${display.variable} ${text.variable} ${captionFont(locale).variable}`;
