import type { ShotId } from "@/lib/scene-store";

/**
 * Camera framing per route, authored separately for landscape and portrait.
 * World layout (meters): facades at z=0 facing +z, sidewalk z 0..3.2, road z 3.2..11.
 * Storefront (episode #01) at x=0, Milo's studio at x=7.2, cellar doors at x≈5.4, z≈1.4.
 */
export type Shot = {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
};

type ShotSet = Record<ShotId, { landscape: Shot; portrait: Shot }>;

export const shots: ShotSet = {
  home: {
    landscape: { position: [-0.6, 1.6, 12.0], target: [-1.0, 3.2, 0], fov: 40 },
    portrait: { position: [2.3, 1.45, 10.8], target: [1.9, 2.55, 0.8], fov: 54 },
  },
  "active-jobs": {
    landscape: { position: [-1.6, 2.1, 5.6], target: [0.4, 2.3, 0], fov: 38 },
    portrait: { position: [0.2, 2.0, 7.4], target: [0.2, 2.6, 0], fov: 52 },
  },
  "client-brief": {
    landscape: { position: [5.2, 1.9, 5.6], target: [7.6, 1.9, 0], fov: 38 },
    portrait: { position: [7.2, 1.9, 7.2], target: [7.2, 2.3, 0], fov: 52 },
  },
  archive: {
    landscape: { position: [3.6, 3.1, 4.6], target: [5.6, 0.2, 1.3], fov: 40 },
    portrait: { position: [5.4, 3.6, 5.6], target: [5.5, 0.4, 1.3], fov: 52 },
  },
  readme: {
    landscape: { position: [-2.5, 6.5, 15], target: [1.5, 5.2, 0], fov: 42 },
    portrait: { position: [1.5, 6.0, 17], target: [1.5, 6.0, 0], fov: 56 },
  },
};

/** Home scroll path: the camera walks right along the block toward Milo's studio. */
export const homeScrollOffset = {
  landscape: { position: [5.2, 0.55, -1.4] as const, target: [5.6, -0.2, 0] as const },
  portrait: { position: [4.8, 0.4, -1.6] as const, target: [5.0, -0.4, 0] as const },
};
