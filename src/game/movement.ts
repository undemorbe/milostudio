import type { Bounds, Collider, Vec2 } from "./world";

/** Framework-free character movement: pure functions, testable without a renderer. */
export type Player = {
  x: number;
  z: number;
  /** Radians around +Y. 0 faces +Z (toward the viewer). */
  heading: number;
  /** Current ground speed, m/s. */
  speed: number;
};

/** Desired direction in world space; length 0..1 is analog strength (joystick). */
export type MoveInput = { x: number; z: number; run?: boolean };

export const WALK_SPEED = 1.9;
export const RUN_SPEED = 3.6;
export const PLAYER_RADIUS = 0.28;
const ACCEL = 9;
const TURN_RATE = 11;
const ARRIVE_RADIUS = 0.08;
const SLOW_RADIUS = 0.6;

const finite = (v: number) => (Number.isFinite(v) ? v : 0);

function turnToward(from: number, to: number, maxStep: number) {
  let d = to - from;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  if (Math.abs(d) <= maxStep) return to;
  return from + Math.sign(d) * maxStep;
}

function resolve(pos: Vec2, c: Collider, r: number) {
  if (c.kind === "circle") {
    const dx = pos.x - c.x;
    const dz = pos.z - c.z;
    const d = Math.hypot(dx, dz);
    const min = c.r + r;
    if (d >= min) return;
    // Exactly on the centre: push straight toward the viewer, the open side of the street.
    const nx = d > 1e-6 ? dx / d : 0;
    const nz = d > 1e-6 ? dz / d : 1;
    pos.x = c.x + nx * min;
    pos.z = c.z + nz * min;
    return;
  }
  const cx = Math.max(c.minX, Math.min(pos.x, c.maxX));
  const cz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  const d = Math.hypot(dx, dz);
  if (d >= r) return;
  if (d > 1e-6) {
    pos.x = cx + (dx / d) * r;
    pos.z = cz + (dz / d) * r;
    return;
  }
  // Centre is inside the box: leave by the nearest face.
  const exits = [
    { d: pos.x - c.minX, x: c.minX - r, z: pos.z },
    { d: c.maxX - pos.x, x: c.maxX + r, z: pos.z },
    { d: pos.z - c.minZ, x: pos.x, z: c.minZ - r },
    { d: c.maxZ - pos.z, x: pos.x, z: c.maxZ + r },
  ].sort((a, b) => a.d - b.d);
  pos.x = exits[0].x;
  pos.z = exits[0].z;
}

export function stepPlayer(p: Player, input: MoveInput, dt: number, colliders: readonly Collider[], bounds: Bounds): Player {
  const ix = finite(input.x);
  const iz = finite(input.z);
  const mag = Math.min(1, Math.hypot(ix, iz));
  const max = input.run ? RUN_SPEED : WALK_SPEED;
  const target = mag * max;
  const k = 1 - Math.exp(-ACCEL * dt);
  let speed = p.speed + (target - p.speed) * k;
  if (speed < 0.005 && target === 0) speed = 0;

  let heading = p.heading;
  if (mag > 0.01) heading = turnToward(heading, Math.atan2(ix, iz), TURN_RATE * dt);

  // Move along the input direction for responsiveness; coast along the heading when releasing.
  const dirX = mag > 0.01 ? ix / Math.hypot(ix, iz) : Math.sin(heading);
  const dirZ = mag > 0.01 ? iz / Math.hypot(ix, iz) : Math.cos(heading);
  const pos = { x: p.x + dirX * speed * dt, z: p.z + dirZ * speed * dt };

  for (const c of colliders) resolve(pos, c, PLAYER_RADIUS);
  pos.x = Math.max(bounds.minX, Math.min(bounds.maxX, pos.x));
  pos.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, pos.z));

  return { x: pos.x, z: pos.z, heading, speed };
}

/** Input that walks toward a point and eases off on arrival (click-to-walk, auto-approach). */
export function steerToward(p: Pick<Player, "x" | "z">, target: Vec2): MoveInput {
  const dx = target.x - p.x;
  const dz = target.z - p.z;
  const d = Math.hypot(dx, dz);
  if (d <= ARRIVE_RADIUS) return { x: 0, z: 0 };
  const strength = Math.min(1, d / SLOW_RADIUS);
  return { x: (dx / d) * strength, z: (dz / d) * strength };
}

export const hasArrived = (p: Pick<Player, "x" | "z">, target: Vec2) => Math.hypot(target.x - p.x, target.z - p.z) <= ARRIVE_RADIUS * 2;
