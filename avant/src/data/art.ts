import { withBasePath } from "@/lib/base-path";
import type { CommonsFile } from "@/lib/wikimedia";

/**
 * The fork's picture collection. Every work here is public domain in the US (made 95+ years ago)
 * and in life+70 countries (the artist died 70+ years ago). tests/unit/art.test.ts enforces both,
 * so a work that is still under copyright can't be added by accident.
 * Images are self-hosted in public/art/ (see scripts/fetch-art.ts); Commons stays the credited source.
 */
export type ArtworkId =
  | "brooklyn-bridge"
  | "black-square"
  | "boy-with-knapsack"
  | "proun-99"
  | "painterly-architectonic";

export type Artwork = {
  id: ArtworkId;
  title: string;
  artist: string;
  artistDied: number;
  /** As written on a wall label. */
  date: string;
  /** Last year the artist worked on it, for the US public-domain check. */
  completed: number;
  medium: string;
  collection: string;
  file: CommonsFile;
  alt: string;
};

export const artworks: Artwork[] = [
  {
    id: "brooklyn-bridge",
    title: "Brooklyn Bridge",
    artist: "Joseph Stella",
    artistDied: 1946,
    date: "1919–20",
    completed: 1920,
    medium: "Oil on canvas",
    collection: "Yale University Art Gallery",
    file: {
      name: "Joseph Stella, 1919-20, Brooklyn Bridge, oil on canvas, 215.3 x 194.6 cm, Yale University Art Gallery.jpg",
      hash: "d/df",
      width: 2713,
      height: 3000,
    },
    alt: "Joseph Stella's Brooklyn Bridge at night: the Gothic arches and steel cables break into shards of deep blue, green and electric light.",
  },
  {
    id: "black-square",
    title: "Black Square",
    artist: "Kazimir Malevich",
    artistDied: 1935,
    date: "1915",
    completed: 1915,
    medium: "Oil on linen",
    collection: "State Tretyakov Gallery, Moscow",
    file: {
      name: "Kazimir Malevich, 1915, Black Suprematic Square, oil on linen canvas, 79.5 x 79.5 cm, Tretyakov Gallery, Moscow.jpg",
      hash: "d/dc",
      width: 1718,
      height: 1718,
    },
    alt: "Kazimir Malevich's Black Square: a black square on a white field, its paint cracked with age into a web of fine lines.",
  },
  {
    id: "boy-with-knapsack",
    title: "Painterly Realism of a Boy with a Knapsack – Color Masses in the Fourth Dimension",
    artist: "Kazimir Malevich",
    artistDied: 1935,
    date: "1915",
    completed: 1915,
    medium: "Oil on canvas",
    collection: "The Museum of Modern Art, New York",
    file: { name: "Black Square and Red Square (Malevich, 1915).jpg", hash: "2/22", width: 1243, height: 2000 },
    alt: "Malevich's Boy with a Knapsack: a large black square above a smaller, tilted red square on a white ground.",
  },
  {
    id: "proun-99",
    title: "Proun 99",
    artist: "El Lissitzky",
    artistDied: 1941,
    date: "c. 1923–25",
    completed: 1925,
    medium: "Water-soluble and metallic paint on wood",
    collection: "Yale University Art Gallery",
    file: { name: "El Lissitzky - Proun 99 - 1941.548 - Yale University Art Gallery.jpg", hash: "b/b9", width: 1455, height: 1920 },
    alt: "El Lissitzky's Proun 99: a black, grey and white cube floats before a dark vertical band, with thin red and white arcs and a red-and-black grid spreading below.",
  },
  {
    id: "painterly-architectonic",
    title: "Painterly Architectonic",
    artist: "Lyubov Popova",
    artistDied: 1924,
    date: "1918",
    completed: 1918,
    medium: "Oil on canvas",
    collection: "Dallas Museum of Art",
    file: { name: "Lyubov Popova - Painterly Architectonics - 1982.10 - Dallas Museum of Art.jpg", hash: "1/1f", width: 6041, height: 9072 },
    alt: "Lyubov Popova's Painterly Architectonic: overlapping planes of red, black, green, white and ochre stacked at angles, like signs on a wall.",
  },
];

/** File name under public/art/. scripts/fetch-art.ts downloads each painting there once. */
export const artFileName = (art: Pick<Artwork, "id">) => `${art.id}.jpg`;

/** Public URL of the self-hosted copy, including the base path the site is served from. */
export const artSrc = (art: Pick<Artwork, "id">) => withBasePath(`/art/${artFileName(art)}`);

export function getArtwork(id: ArtworkId): Artwork {
  const found = artworks.find((a) => a.id === id);
  if (!found) throw new Error(`Artwork "${id}" is missing from data/art.ts`);
  return found;
}
