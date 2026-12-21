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
  | "airplane-flying"
  | "boy-with-knapsack"
  | "proun-99"
  | "painterly-architectonic"
  | "red-bonbon"
  | "composition-8";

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
    id: "airplane-flying",
    title: "Suprematist Composition: Airplane Flying",
    artist: "Kazimir Malevich",
    artistDied: 1935,
    date: "1915",
    completed: 1915,
    medium: "Oil on canvas",
    collection: "The Museum of Modern Art, New York",
    file: { name: "Suprematist Composition - Airplane Flying (Malevich, 1915).jpg", hash: "7/73", width: 1660, height: 2000 },
    alt: "Malevich's Airplane Flying: black, yellow, red and blue rectangles of different lengths tilt together across a white ground.",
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
  {
    id: "red-bonbon",
    title: "Merzz. 53. Red Bonbon",
    artist: "Kurt Schwitters",
    artistDied: 1948,
    date: "1920",
    completed: 1920,
    medium: "Collage",
    collection: "Solomon R. Guggenheim Museum, New York",
    file: { name: "'Merzz. 53. Red Bonbon' by Kurt Schwitters, 1920.JPG", hash: "8/88", width: 2235, height: 3108 },
    alt: "Kurt Schwitters' Red Bonbon: scraps of red, pink, pale blue and brown paper, gauze and printed labels glued into a dense collage, signed in pencil below.",
  },
  {
    id: "composition-8",
    title: "Composition VIII",
    artist: "Vasily Kandinsky",
    artistDied: 1944,
    date: "1923",
    completed: 1923,
    medium: "Oil on canvas",
    collection: "Solomon R. Guggenheim Museum, New York",
    file: {
      name: "Vassily Kandinsky, 1923 - Composition 8, huile sur toile, 140 cm x 201 cm, Musée Guggenheim, New York.jpg",
      hash: "4/47",
      width: 1090,
      height: 755,
    },
    alt: "Kandinsky's Composition VIII: circles, triangles, grids and thin crossing lines scattered over a pale ground like a musical score.",
  },
];

/** File name under public/art/. scripts/fetch-art.ts downloads each painting there once. */
export const artFileName = (art: Pick<Artwork, "id">) => `${art.id}.jpg`;

/** Public URL of the self-hosted copy. */
export const artSrc = (art: Pick<Artwork, "id">) => `/art/${artFileName(art)}`;

export function getArtwork(id: ArtworkId): Artwork {
  const found = artworks.find((a) => a.id === id);
  if (!found) throw new Error(`Artwork "${id}" is missing from data/art.ts`);
  return found;
}
