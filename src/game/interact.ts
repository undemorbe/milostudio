import type { Vec2 } from "./world";

export type Interactable = {
  id: string;
  /** door = leads to a page, find = a small discovery on the block. */
  kind: "door" | "find";
  x: number;
  z: number;
  /** How close Milo has to be for the prompt to appear. */
  radius: number;
  label: string;
  verb: string;
  href?: string;
  /** Where Milo stands to use it (defaults to x/z). */
  approach?: Vec2;
};

export function nearestInteractable<T extends Interactable>(pos: Vec2, items: readonly T[]): T | null {
  let best: T | null = null;
  let bestD = Infinity;
  for (const it of items) {
    const d = Math.hypot(pos.x - it.x, pos.z - it.z);
    if (d <= it.radius && d < bestD) {
      best = it;
      bestD = d;
    }
  }
  return best;
}
