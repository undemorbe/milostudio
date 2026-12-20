/**
 * Art directions for the Style Lab. The same world is rendered through a different
 * post-processing look + UI token set, so directions can be compared side by side.
 */
export type StyleId = "cozy" | "cinematic" | "constructivist" | "riso" | "diorama";

export type StyleDef = {
  id: StyleId;
  index: number; // shader switch
  name: string;
  nameRu: string;
  pitch: string;
  ui: {
    canvas: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accentInk: string;
    line: string;
    /** Headline treatment for the sample hero. */
    headline: "sign" | "wide" | "slab" | "mono";
    headlineCase: "upper" | "none";
  };
};

export const STYLES: StyleDef[] = [
  {
    id: "cozy",
    index: 0,
    name: "Cozy stylized",
    nameRu: "Уютная стилизация (текущий)",
    pitch: "Animated-film miniature: warm windows, cold snow, soft materials. Friendly, safe, familiar.",
    ui: { canvas: "#0b0c0e", surface: "#14161a", ink: "#f4f5f7", muted: "#8e95a2", accent: "#3b82f6", accentInk: "#ffffff", line: "#262a32", headline: "sign", headlineCase: "upper" },
  },
  {
    id: "cinematic",
    index: 1,
    name: "Cinematic realism",
    nameRu: "Кино-реализм",
    pitch: "Night photography on 35mm: crushed blacks, sodium highlights, grain, lens falloff. Serious, premium, moody.",
    ui: { canvas: "#060708", surface: "#0e0f11", ink: "#ece8e1", muted: "#7d7a74", accent: "#e8a34a", accentInk: "#160d02", line: "#24221f", headline: "wide", headlineCase: "upper" },
  },
  {
    id: "constructivist",
    index: 2,
    name: "Constructivism",
    nameRu: "Конструктивизм",
    pitch: "Agitprop poster logic: three inks, hard diagonals, hatched mid-tones. Loud, graphic, unmistakable in a feed.",
    ui: { canvas: "#ede3cc", surface: "#e4d7ba", ink: "#141210", muted: "#5b5246", accent: "#c8261e", accentInk: "#ede3cc", line: "#141210", headline: "slab", headlineCase: "upper" },
  },
  {
    id: "riso",
    index: 3,
    name: "Risograph print",
    nameRu: "Ризограф / абстрактная печать",
    pitch: "Two-ink zine: cobalt + fluorescent orange halftones, misregistered on paper. Indie, tactile, designer-y.",
    ui: { canvas: "#f1ebdf", surface: "#e9e1d2", ink: "#1f3fbf", muted: "#5d6aa8", accent: "#ff5a36", accentInk: "#ffffff", line: "#1f3fbf", headline: "mono", headlineCase: "upper" },
  },
  {
    id: "diorama",
    index: 4,
    name: "Paper diorama",
    nameRu: "Бумажная диорама",
    pitch: "Cut-paper layers with ink outlines and flat tones, like a hand-built shop-window model. Crafty, warm, original.",
    ui: { canvas: "#1b2230", surface: "#232c3d", ink: "#f6efe2", muted: "#a5acb8", accent: "#f2b66d", accentInk: "#1b1206", line: "#36405a", headline: "sign", headlineCase: "none" },
  },
];

export const getStyle = (id: string | null | undefined) => STYLES.find((s) => s.id === id) ?? STYLES[0];
