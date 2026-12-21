import { describe, expect, it } from "vitest";
import { nearestInteractable, type Interactable } from "@/game/interact";
import { stepPlayer, steerToward, WALK_SPEED, type Player } from "@/game/movement";
import { BOUNDS, COLLIDERS, groundY, INTERACTABLES, type Collider } from "@/game/world";

const start = (x = 0, z = 2): Player => ({ x, z, heading: 0, speed: 0 });
const bounds = { minX: -10, maxX: 10, minZ: 0.5, maxZ: 8 };

function run(p: Player, input: { x: number; z: number; run?: boolean }, seconds: number, colliders: Collider[] = []) {
  let s = p;
  for (let t = 0; t < seconds; t += 1 / 60) s = stepPlayer(s, input, 1 / 60, colliders, bounds);
  return s;
}

describe("stepPlayer", () => {
  it("walks in the input direction at walking speed", () => {
    const p = run(start(), { x: 1, z: 0 }, 2);
    expect(p.x).toBeGreaterThan(WALK_SPEED * 1.6);
    expect(p.x).toBeLessThan(WALK_SPEED * 2.05);
    expect(p.z).toBeCloseTo(2, 5);
  });

  it("runs faster than it walks", () => {
    const walk = run(start(), { x: 1, z: 0 }, 1);
    const sprint = run(start(), { x: 1, z: 0, run: true }, 1);
    expect(sprint.x).toBeGreaterThan(walk.x * 1.4);
  });

  it("slows to a stop without input", () => {
    const moving = run(start(), { x: 1, z: 0 }, 1);
    const stopped = run(moving, { x: 0, z: 0 }, 1);
    expect(stopped.speed).toBeLessThan(0.01);
    const after = run(stopped, { x: 0, z: 0 }, 1);
    expect(after.x).toBeCloseTo(stopped.x, 3);
  });

  it("turns to face the direction of travel", () => {
    const p = run(start(), { x: 1, z: 0 }, 1);
    expect(p.heading).toBeCloseTo(Math.PI / 2, 2);
  });

  it("never leaves the walkable bounds", () => {
    const p = run(start(9, 2), { x: 1, z: 1 }, 4);
    expect(p.x).toBeLessThanOrEqual(bounds.maxX);
    expect(p.z).toBeLessThanOrEqual(bounds.maxZ);
  });

  it("is pushed out of round obstacles", () => {
    const post: Collider = { kind: "circle", x: 2, z: 2, r: 0.3 };
    const p = run(start(), { x: 1, z: 0 }, 2, [post]);
    expect(Math.hypot(p.x - 2, p.z - 2)).toBeGreaterThanOrEqual(0.3);
    expect(p.x).toBeLessThan(2);
  });

  it("is pushed out of box obstacles", () => {
    const stoop: Collider = { kind: "box", minX: 2, maxX: 4, minZ: 0, maxZ: 3 };
    const p = run(start(), { x: 1, z: 0 }, 2, [stoop]);
    expect(p.x).toBeLessThan(2);
  });

  it("ignores NaN input instead of corrupting the position", () => {
    const p = stepPlayer(start(), { x: Number.NaN, z: 1 }, 1 / 60, [], bounds);
    expect(Number.isFinite(p.x)).toBe(true);
    expect(Number.isFinite(p.z)).toBe(true);
  });
});

describe("steerToward", () => {
  it("points at the target and fades out on arrival", () => {
    const far = steerToward(start(0, 2), { x: 3, z: 2 });
    expect(far.x).toBeCloseTo(1, 5);
    expect(far.z).toBeCloseTo(0, 5);
    const near = steerToward(start(2.98, 2), { x: 3, z: 2 });
    expect(Math.hypot(near.x, near.z)).toBe(0);
  });
});

describe("nearestInteractable", () => {
  const items: Interactable[] = [
    { id: "a", kind: "door", x: 0, z: 1, radius: 1, label: "A", verb: "Open" },
    { id: "b", kind: "door", x: 1.5, z: 1, radius: 1, label: "B", verb: "Open" },
  ];
  it("returns the closest item within its radius", () => {
    expect(nearestInteractable({ x: 1.0, z: 1 }, items)?.id).toBe("b");
    expect(nearestInteractable({ x: 0.2, z: 1 }, items)?.id).toBe("a");
  });
  it("returns null when nothing is in reach", () => {
    expect(nearestInteractable({ x: 6, z: 6 }, items)).toBeNull();
  });
});

describe("world map", () => {
  it("puts every interactable somewhere Milo can actually stand", () => {
    for (const it of INTERACTABLES) {
      const ax = it.approach?.x ?? it.x;
      const az = it.approach?.z ?? it.z;
      expect(ax).toBeGreaterThanOrEqual(BOUNDS.minX);
      expect(ax).toBeLessThanOrEqual(BOUNDS.maxX);
      expect(az).toBeGreaterThanOrEqual(BOUNDS.minZ);
      expect(az).toBeLessThanOrEqual(BOUNDS.maxZ);
      const blocked = COLLIDERS.some((c) =>
        c.kind === "circle" ? Math.hypot(ax - c.x, az - c.z) < c.r : ax > c.minX && ax < c.maxX && az > c.minZ && az < c.maxZ,
      );
      expect(blocked, `${it.id} approach point is inside a collider`).toBe(false);
      expect(Math.hypot(ax - it.x, az - it.z)).toBeLessThan(it.radius);
    }
  });

  it("steps down off the curb onto the road", () => {
    expect(groundY(1)).toBeGreaterThan(groundY(5));
  });
});
