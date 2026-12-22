/**
 * Pre-rendered 3D. The scenes are written and path-traced in scripts/render; scripts/render/encode.sh turns
 * the frames into these files. Every film's background is the page color it sits on, so it needs no frame.
 */
export type FilmRender = {
  /** Seamless loop. */
  loop: string;
  /** Plays once before the loop and ends on the loop's first frame. */
  intro?: string;
  /** The loop's first frame: shown while loading, under reduced motion and with Save-Data. */
  poster: string;
  width: number;
  height: number;
};

export type SequenceRender = {
  /** Folders of numbered frames, one per screen size: 000.webp, 001.webp... */
  wide: { dir: string; frames: number };
  narrow: { dir: string; frames: number };
  /** The last frame, for reduced motion and before the frames load. */
  poster: string;
  width: number;
  height: number;
};

const film = (name: string, width: number, height: number, intro?: string): FilmRender => ({
  loop: `/3d/${name}.mp4`,
  ...(intro && { intro: `/3d/${intro}.mp4` }),
  poster: `/3d/${name}.webp`,
  width,
  height,
});

export const bridgeFilm = film("bridge", 1920, 1080, "bridge-intro");
export const cameraFilm = film("camera", 1080, 1080);
export const linksFilm = film("links", 1440, 720);

/** One solid per process step, in the order of `process` in data/offer.ts. */
export const stepFilms: readonly FilmRender[] = [1, 2, 3, 4].map((n) => film(`solid-${n}`, 480, 480));

export const blockSequence: SequenceRender = {
  wide: { dir: "/3d/block/wide", frames: 72 },
  narrow: { dir: "/3d/block/narrow", frames: 36 },
  poster: "/3d/block.webp",
  width: 1280,
  height: 1040,
};

export type StillRender = { src: string; width: number; height: number };

/** Pictures inside the redesign examples. */
export const stills = {
  /** 4 x 3 bins, each a quarter of the width and a third of the height. */
  spices: { src: "/3d/spices.webp", width: 1600, height: 1200 },
  /** On the example's fjord blue, #cfe0e8. */
  fatbike: { src: "/3d/fatbike.webp", width: 1600, height: 1100 },
} satisfies Record<string, StillRender>;

export function framePath(dir: string, frame: number): string {
  return `${dir}/${String(frame).padStart(3, "0")}.webp`;
}
