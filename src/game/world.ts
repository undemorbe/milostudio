import type { FindId } from "@/data/finds";
import type { Interactable } from "./interact";
import { seeded } from "./rng";

/**
 * The walkable block, in meters. Single source of truth for where things stand:
 * the 3D props read their positions from here, so collisions always match what you see.
 * Facades at z=0 facing +z, sidewalk z 0..3.2 (raised 0.15), road beyond.
 */
export type Vec2 = { x: number; z: number };
export type Bounds = { minX: number; maxX: number; minZ: number; maxZ: number };
export type Collider = { kind: "circle"; x: number; z: number; r: number } | { kind: "box"; minX: number; maxX: number; minZ: number; maxZ: number };

export const SIDEWALK_D = 3.2;
export const SIDEWALK_Y = 0.15;
export const BOUNDS: Bounds = { minX: -21.5, maxX: 23.5, minZ: 0.45, maxZ: 7.4 };

/** Ground height under a point: the curb is a real step down to the road. */
export const groundY = (z: number) => (z < SIDEWALK_D ? SIDEWALK_Y : 0);

/** Where Milo stands when the page is not in walk mode. */
export const MILO_HOME: Vec2 & { heading: number } = { x: 2.45, z: 1.75, heading: -0.12 };

/* Props --------------------------------------------------------------------------------------- */

export const PROPS = {
  lamps: [
    { x: -4.6, z: 2.75 },
    { x: 11.6, z: 2.75 },
    { x: -17, z: 2.75 },
  ],
  trees: [
    { x: -9.8, z: 2.45, seed: 3 },
    { x: 17.6, z: 2.45, seed: 8 },
  ],
  hydrant: { x: -1.9, z: 2.75 },
  newspaperBoxes: { x: -3.9, z: 2.5 },
  bicycle: { x: -8.1, z: 2.65, rot: 0.15 },
  milkCrates: { x: -2.9, z: 0.55 },
  trashCan: { x: 12.6, z: 2.6 },
  cellar: { x: 4.55, z: 1.25 },
  snowman: { x: 19.3, z: 2.35 },
  /** Brownstone stoops: door centre x (world), see Buildings BLOCK (x + width * 0.28). */
  stoops: [
    { x: -13.1 + 6.2 * 0.28, setback: 0.15 },
    { x: -6.9 + 6.2 * 0.28, setback: 0.15 },
    { x: 14.2 + 6.6 * 0.28, setback: 0.15 },
  ],
} as const;

const STOOP_HALF_W = 0.95;
const STOOP_DEPTH = 2.1;

/** Shovelled paths through the curb banks: the crossing, the studio door, and each stoop. */
const CLEARED: [number, number][] = [
  [-1.4, 3.8],
  [8.9, 11.0],
  [-12.4, -10.4],
  [-6.2, -4.2],
  [15.0, 17.0],
];

/** Snow banks along the curb, with shovelled gaps so the road is reachable from every door. */
export const SNOW_BANKS: { x: number; z: number; sx: number; sy: number; sz: number }[] = (() => {
  const out: { x: number; z: number; sx: number; sy: number; sz: number }[] = [];
  const r = seeded(7);
  for (let x = -30; x < 30; x += 0.9 + r() * 1.4) {
    if (CLEARED.some(([a, b]) => x > a && x < b)) continue;
    out.push({ x, z: SIDEWALK_D - 0.25 + r() * 0.2, sx: 0.9 + r() * 1.3, sy: 0.3 + r() * 0.3, sz: 0.55 + r() * 0.3 });
  }
  return out;
})();

export const COLLIDERS: Collider[] = [
  ...PROPS.lamps.map((l) => ({ kind: "circle" as const, x: l.x, z: l.z, r: 0.22 })),
  ...PROPS.trees.map((t) => ({ kind: "box" as const, minX: t.x - 0.64, maxX: t.x + 0.64, minZ: t.z - 0.64, maxZ: t.z + 0.64 })),
  { kind: "circle", x: PROPS.hydrant.x, z: PROPS.hydrant.z, r: 0.24 },
  { kind: "box", minX: PROPS.newspaperBoxes.x - 0.25, maxX: PROPS.newspaperBoxes.x + 1.3, minZ: PROPS.newspaperBoxes.z - 0.24, maxZ: PROPS.newspaperBoxes.z + 0.24 },
  { kind: "box", minX: PROPS.bicycle.x - 0.88, maxX: PROPS.bicycle.x + 0.88, minZ: PROPS.bicycle.z - 0.22, maxZ: PROPS.bicycle.z + 0.22 },
  { kind: "box", minX: PROPS.milkCrates.x - 0.25, maxX: PROPS.milkCrates.x + 0.75, minZ: PROPS.milkCrates.z - 0.26, maxZ: PROPS.milkCrates.z + 0.26 },
  { kind: "circle", x: PROPS.trashCan.x, z: PROPS.trashCan.z, r: 0.3 },
  { kind: "circle", x: PROPS.snowman.x, z: PROPS.snowman.z, r: 0.36 },
  ...PROPS.stoops.map((s) => ({ kind: "box" as const, minX: s.x - STOOP_HALF_W, maxX: s.x + STOOP_HALF_W, minZ: 0, maxZ: s.setback + STOOP_DEPTH + 0.05 })),
  ...SNOW_BANKS.map((b) => ({ kind: "box" as const, minX: b.x - b.sx * 0.42, maxX: b.x + b.sx * 0.42, minZ: b.z - b.sz * 0.42, maxZ: b.z + b.sz * 0.42 })),
];

/* Interactables -------------------------------------------------------------------------------- */

export type DoorId = "storefront" | "studio" | "cellar" | "readme";
export type InteractableId = DoorId | FindId;
export type WorldInteractable = Interactable & { id: InteractableId };

export const INTERACTABLES: WorldInteractable[] = [
  { id: "storefront", kind: "door", x: 2.575, z: 0.75, radius: 1.15, label: "Episode 01 · Shelsky's case", verb: "Go inside", href: "/active-jobs", approach: { x: 2.575, z: 0.7 } },
  { id: "studio", kind: "door", x: 9.975, z: 0.75, radius: 1.15, label: "Milo's studio", verb: "Start a project", href: "/client-brief", approach: { x: 9.975, z: 0.7 } },
  { id: "cellar", kind: "door", x: 4.55, z: 1.25, radius: 1.25, label: "Cellar doors", verb: "Try the lock", href: "/archive", approach: { x: 4.55, z: 2.2 } },
  { id: "readme", kind: "door", x: -3.9, z: 2.5, radius: 1.15, label: "The block paper", verb: "Read about Milo", href: "/readme", approach: { x: -3.9, z: 1.85 } },
  { id: "menu", kind: "find", x: -1.3, z: 0.6, radius: 0.95, label: "Something taped to the glass", verb: "Look", approach: { x: -1.3, z: 0.75 } },
  { id: "cat", kind: "find", x: 6.0, z: 0.6, radius: 0.95, label: "Someone in the studio window", verb: "Say hi", approach: { x: 6.0, z: 0.7 } },
  { id: "sketchbook", kind: "find", x: -5.6, z: 2.0, radius: 1.0, label: "A sketchbook on the step", verb: "Pick it up", approach: { x: -6.4, z: 1.6 } },
  { id: "tote", kind: "find", x: -8.1, z: 2.65, radius: 1.1, label: "A bag on the bike", verb: "Look", approach: { x: -8.1, z: 2.0 } },
  { id: "twin", kind: "find", x: 19.3, z: 2.35, radius: 1.2, label: "A snowman", verb: "Look closer", approach: { x: 19.3, z: 1.5 } },
  { id: "sticker", kind: "find", x: 11.6, z: 2.75, radius: 1.1, label: "A sticker on the lamp post", verb: "Look", approach: { x: 11.6, z: 2.0 } },
];

export const getInteractable = (id: string) => INTERACTABLES.find((i) => i.id === id) ?? null;
export const FIND_COUNT = INTERACTABLES.filter((i) => i.kind === "find").length;
