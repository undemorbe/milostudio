"use client";

import { Instance, Instances } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { sharedGeometry, sharedMaterials } from "./materials";
import { toon } from "./toon";
import { brickTextures, brownstoneTextures, windowInteriorTexture } from "./textures";

export type BuildingSpec = {
  x: number;
  width: number;
  height: number;
  kind: "brick" | "brownstone";
  palette?: "red" | "brown" | "dark";
  /** Ground floor treatment. "custom" = rendered by a dedicated component (storefront, studio). */
  ground: "stoop" | "plain" | "custom";
  fireEscape?: boolean;
  seed: number;
  /** Facade z offset for a ragged, real street line. */
  setback?: number;
};

const GROUND_H = 3.2;
const FLOOR_H = 2.9;
const WIN_W = 0.95;
const WIN_H = 1.55;

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

type WindowSlot = { x: number; y: number; lit: boolean; variant: number; warmth: number; extra: "none" | "planter" | "ac" };

/** Brownstones have a raised parlor floor above the stoop. */
export const groundHeight = (spec: BuildingSpec) => (spec.ground === "stoop" ? 4.5 : GROUND_H);

function windowSlots(spec: BuildingSpec): WindowSlot[] {
  const r = rng(spec.seed);
  const cols = Math.max(2, Math.floor((spec.width - 0.6) / 1.75));
  const gh = groundHeight(spec);
  const floors = Math.floor((spec.height - gh - 0.9) / FLOOR_H);
  const span = spec.width - 1.2;
  const slots: WindowSlot[] = [];
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const x = -span / 2 + (span / (cols - 1 || 1)) * c;
      slots.push({
        x: cols === 1 ? 0 : x,
        y: gh + f * FLOOR_H + FLOOR_H * 0.55,
        lit: r() < 0.56,
        variant: Math.floor(r() * 4),
        warmth: 0.5 + r() * 0.3,
        extra: ((v) => (v < 0.18 ? "planter" : v < 0.3 ? "ac" : "none"))(r()),
      });
    }
  }
  return slots;
}

function useInteriorVariants() {
  return useMemo(() => {
    const base = windowInteriorTexture();
    return [0, 1, 2, 3].map((i) => {
      const t = base.clone();
      t.repeat.set(0.5, 0.5);
      t.offset.set((i % 2) * 0.5, Math.floor(i / 2) * 0.5);
      t.needsUpdate = true;
      return new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
    });
  }, []);
}

export function Building({ spec }: { spec: BuildingSpec }) {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const interiors = useInteriorVariants();
  const slots = useMemo(() => windowSlots(spec), [spec]);
  const fz = spec.setback ?? 0;
  const gh = groundHeight(spec);
  // Custom ground floors (storefront, studio) are open rooms, so the solid body starts above them.
  const bodyBase = spec.ground === "custom" ? GROUND_H : 0;

  const facade = useMemo(() => {
    const tex = spec.kind === "brownstone" ? brownstoneTextures() : brickTextures(spec.palette ?? "red");
    const map = tex.map.clone();
    const bump = tex.bump.clone();
    const rx = spec.width / (spec.kind === "brownstone" ? 3.2 : 2.2);
    const ry = spec.height / (spec.kind === "brownstone" ? 3.2 : 2.2);
    for (const t of [map, bump]) {
      t.repeat.set(rx, ry);
      t.needsUpdate = true;
    }
    return toon({ map, bumpMap: bump, bumpScale: 1.2 });
  }, [spec]);

  const frameMat = spec.kind === "brownstone" ? m.ironGreen : m.trimCream;
  const lintelMat = m.stoneLight;

  return (
    <group position={[spec.x, 0, fz]}>
      {/* Body */}
      <mesh
        geometry={g.box}
        material={facade}
        position={[0, bodyBase + (spec.height - bodyBase) / 2, -4]}
        scale={[spec.width, spec.height - bodyBase, 8]}
        castShadow
        receiveShadow
      />

      {/* Cornice with snow */}
      <group position={[0, spec.height, 0]}>
        <mesh geometry={g.box} material={m.trimDark} position={[0, -0.25, 0.12]} scale={[spec.width + 0.12, 0.5, 0.5]} castShadow />
        <mesh geometry={g.box} material={m.trimDark} position={[0, -0.62, 0.04]} scale={[spec.width, 0.12, 0.28]} />
        <mesh geometry={g.box} material={m.snow} position={[0, 0.04, 0.14]} scale={[spec.width + 0.1, 0.1, 0.5]} />
        {/* roof snow */}
        <mesh geometry={g.box} material={m.snow} position={[0, 0.02, -4]} scale={[spec.width, 0.06, 7.6]} />
        {/* brackets under the cornice */}
        <Instances geometry={g.box} material={m.trimDark} limit={24}>
          {Array.from({ length: Math.floor(spec.width / 0.55) }, (_, i) => (
            <Instance key={i} position={[-spec.width / 2 + 0.3 + i * 0.55, -0.78, 0.2]} scale={[0.12, 0.26, 0.3]} />
          ))}
        </Instances>
      </group>
      <Roof spec={spec} />

      {/* Floor bands between ground and upper floors */}
      <mesh geometry={g.box} material={lintelMat} position={[0, gh + 0.05, 0.06]} scale={[spec.width, 0.22, 0.2]} castShadow />
      <mesh geometry={g.box} material={m.snow} position={[0, gh + 0.18, 0.1]} scale={[spec.width, 0.05, 0.18]} />

      {/* Windows: frames, panes, lintels, sills, snow on sills */}
      <Instances geometry={g.box} material={frameMat} limit={slots.length}>
        {slots.map((s, i) => (
          <Instance key={i} position={[s.x, s.y, 0.03]} scale={[WIN_W + 0.14, WIN_H + 0.14, 0.08]} />
        ))}
      </Instances>
      <Instances geometry={g.box} material={frameMat} limit={slots.length}>
        {slots.map((s, i) => (
          <Instance key={i} position={[s.x, s.y + 0.08, 0.085]} scale={[WIN_W, 0.05, 0.03]} />
        ))}
      </Instances>
      {[0, 1, 2, 3].map((v) => {
        const lit = slots.filter((s) => s.lit && s.variant === v);
        if (!lit.length) return null;
        return (
          <Instances key={v} geometry={g.plane} material={interiors[v]} limit={lit.length}>
            {lit.map((s, i) => (
              <Instance key={i} position={[s.x, s.y, 0.08]} scale={[WIN_W, WIN_H, 1]} color={new THREE.Color(s.warmth, s.warmth * 0.92, s.warmth * 0.85)} />
            ))}
          </Instances>
        );
      })}
      {slots.some((s) => !s.lit) && (
        <Instances geometry={g.plane} material={m.darkGlass} limit={slots.length}>
          {slots
            .filter((s) => !s.lit)
            .map((s, i) => (
              <Instance key={i} position={[s.x, s.y, 0.08]} scale={[WIN_W, WIN_H, 1]} />
            ))}
        </Instances>
      )}
      <Instances geometry={g.box} material={lintelMat} limit={slots.length} castShadow>
        {slots.map((s, i) => (
          <Instance key={i} position={[s.x, s.y + WIN_H / 2 + 0.17, 0.08]} scale={[WIN_W + 0.4, 0.2, 0.18]} />
        ))}
      </Instances>
      <Instances geometry={g.box} material={lintelMat} limit={slots.length} castShadow>
        {slots.map((s, i) => (
          <Instance key={i} position={[s.x, s.y - WIN_H / 2 - 0.1, 0.12]} scale={[WIN_W + 0.24, 0.1, 0.26]} />
        ))}
      </Instances>
      <Instances geometry={g.box} material={m.snow} limit={slots.length * 2}>
        {slots.flatMap((s, i) => [
          <Instance key={`s${i}`} position={[s.x, s.y - WIN_H / 2 - 0.02, 0.13]} scale={[WIN_W + 0.18, 0.07, 0.24]} />,
          <Instance key={`l${i}`} position={[s.x, s.y + WIN_H / 2 + 0.29, 0.1]} scale={[WIN_W + 0.36, 0.05, 0.16]} />,
        ])}
      </Instances>

      {/* Window boxes with winter greens, and the odd air conditioner */}
      {slots.map((s, i) =>
        s.extra === "planter" ? (
          <group key={`x${i}`} position={[s.x, s.y - WIN_H / 2 - 0.2, 0.26]}>
            <mesh geometry={g.box} material={m.woodDark} scale={[WIN_W + 0.1, 0.22, 0.26]} castShadow />
            <Instances geometry={g.sphere} material={m.leaf} limit={6}>
              {[-0.36, -0.12, 0.12, 0.36].map((px) => (
                <Instance key={px} position={[px, 0.17, 0]} scale={[0.26, 0.2, 0.22]} />
              ))}
            </Instances>
            <mesh geometry={g.box} material={m.snow} position={[0, 0.26, 0]} scale={[WIN_W, 0.05, 0.2]} />
          </group>
        ) : s.extra === "ac" && !spec.fireEscape ? (
          <group key={`x${i}`} position={[s.x + 0.12, s.y - WIN_H / 2 + 0.28, 0.2]}>
            <mesh geometry={g.box} material={m.trimCream} scale={[0.6, 0.38, 0.42]} castShadow />
            <mesh geometry={g.box} material={m.iron} position={[0, 0, 0.212]} scale={[0.5, 0.26, 0.01]} />
            <mesh geometry={g.box} material={m.snow} position={[0, 0.21, 0]} scale={[0.6, 0.05, 0.42]} />
          </group>
        ) : null,
      )}

      {spec.fireEscape && <FireEscape width={Math.min(spec.width - 1.2, 3.6)} floors={Math.floor((spec.height - gh - 0.9) / FLOOR_H)} />}
      {spec.ground === "stoop" && <Stoop width={spec.width} />}
      {spec.ground === "plain" && <PlainGround width={spec.width} seed={spec.seed} />}
    </group>
  );
}

/** Rooftops are on show from the diorama angle: parapet, chimneys, vents, and a water tower on the tall ones. */
function Roof({ spec }: { spec: BuildingSpec }) {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const items = useMemo(() => {
    const r = rng(spec.seed * 31 + 7);
    const chimneys = Array.from({ length: 1 + Math.floor(r() * 2) }, () => ({ x: (r() - 0.5) * (spec.width - 1.4), z: -1.5 - r() * 5 }));
    const vent = { x: (r() - 0.5) * (spec.width - 1.6), z: -3 - r() * 3 };
    return { chimneys, vent, tower: spec.height > 12 };
  }, [spec.seed, spec.width, spec.height]);
  const tank = useMemo(() => toon({ color: "#6b4a32" }), []);
  return (
    <group position={[0, spec.height, 0]}>
      {/* parapet */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.box} material={m.trimDark} position={[(s * spec.width) / 2 - s * 0.08, 0.25, -4]} scale={[0.16, 0.5, 7.9]} castShadow />
      ))}
      <mesh geometry={g.box} material={m.trimDark} position={[0, 0.25, -7.92]} scale={[spec.width, 0.5, 0.16]} />
      {items.chimneys.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]}>
          <mesh geometry={g.box} material={m.stoneWarm} position={[0, 0.6, 0]} scale={[0.6, 1.2, 0.5]} castShadow />
          <mesh geometry={g.box} material={m.trimDark} position={[0, 1.24, 0]} scale={[0.7, 0.1, 0.6]} />
          <mesh geometry={g.box} material={m.snow} position={[0, 1.31, 0]} scale={[0.66, 0.05, 0.56]} />
        </group>
      ))}
      <group position={[items.vent.x, 0, items.vent.z]}>
        <mesh geometry={g.cyl} material={m.stoneLight} position={[0, 0.35, 0]} scale={[0.3, 0.7, 0.3]} />
        <mesh geometry={g.cyl} material={m.iron} position={[0, 0.74, 0]} scale={[0.44, 0.08, 0.44]} />
      </group>
      {items.tower && (
        <group position={[spec.width * 0.18, 0, -4.6]}>
          {[-0.55, 0.55].flatMap((lx) =>
            [-0.55, 0.55].map((lz) => <mesh key={`${lx}${lz}`} geometry={g.box} material={m.iron} position={[lx, 0.7, lz]} scale={[0.07, 1.4, 0.07]} />),
          )}
          <mesh geometry={g.cyl} material={tank} position={[0, 2.25, 0]} scale={[1.6, 1.7, 1.6]} castShadow />
          {[1.7, 2.3, 2.9].map((hy) => (
            <mesh key={hy} geometry={g.cyl} material={m.iron} position={[0, hy, 0]} scale={[1.63, 0.04, 1.63]} />
          ))}
          <mesh position={[0, 3.4, 0]} material={m.trimDark} castShadow>
            <coneGeometry args={[0.92, 0.6, 16]} />
          </mesh>
          <mesh position={[0, 3.48, 0]} material={m.snow}>
            <coneGeometry args={[0.8, 0.4, 16]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function FireEscape({ width, floors }: { width: number; floors: number }) {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const depth = 0.95;
  const levels = Array.from({ length: floors }, (_, f) => GROUND_H + f * FLOOR_H + 0.12);
  const bars = Math.round(width / 0.16);
  return (
    <group position={[0, 0, 0]}>
      {levels.map((y, f) => (
        <group key={f} position={[0, y, depth / 2 + 0.05]}>
          {/* platform */}
          <mesh geometry={g.box} material={m.iron} scale={[width, 0.05, depth]} castShadow />
          <mesh geometry={g.box} material={m.snow} position={[0, 0.05, 0]} scale={[width - 0.05, 0.05, depth - 0.08]} />
          {/* rails */}
          <mesh geometry={g.box} material={m.iron} position={[0, 0.95, depth / 2]} scale={[width, 0.04, 0.04]} castShadow />
          <mesh geometry={g.box} material={m.iron} position={[0, 0.5, depth / 2]} scale={[width, 0.03, 0.03]} />
          <mesh geometry={g.box} material={m.snow} position={[0, 0.99, depth / 2]} scale={[width, 0.035, 0.06]} />
          <Instances geometry={g.box} material={m.iron} limit={bars + 4}>
            {Array.from({ length: bars }, (_, i) => (
              <Instance key={i} position={[-width / 2 + (i + 0.5) * (width / bars), 0.48, depth / 2]} scale={[0.018, 0.95, 0.018]} />
            ))}
            {[-1, 1].map((side) => (
              <Instance key={side} position={[(side * width) / 2, 0.48, 0]} scale={[0.04, 0.95, depth]} />
            ))}
          </Instances>
          {/* ladder down to the floor below (not from the lowest platform) */}
          {f > 0 && (
            <group position={[width * 0.18, -FLOOR_H / 2 + 0.05, 0.05]} rotation={[0, 0, f % 2 ? 0.88 : -0.88]}>
              <mesh geometry={g.box} material={m.iron} position={[0, 0, -0.22]} scale={[FLOOR_H * 1.22, 0.05, 0.04]} castShadow />
              <mesh geometry={g.box} material={m.iron} position={[0, 0, 0.22]} scale={[FLOOR_H * 1.22, 0.05, 0.04]} />
            </group>
          )}
        </group>
      ))}
      {/* drop ladder hanging from the first platform */}
      <mesh geometry={g.box} material={m.iron} position={[-width * 0.3, GROUND_H - 0.7, depth + 0.02]} scale={[0.04, 1.6, 0.04]} />
      <mesh geometry={g.box} material={m.iron} position={[-width * 0.3 + 0.4, GROUND_H - 0.7, depth + 0.02]} scale={[0.04, 1.6, 0.04]} />
    </group>
  );
}

function Stoop({ width }: { width: number }) {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const steps = 7;
  const doorX = width * 0.28;
  const rise = 0.2;
  const run = 0.3;
  return (
    <group>
      {/* Rusticated ground floor: garden-level windows with iron grilles */}
      {[-width * 0.25].map((x) => (
        <group key={x} position={[x, 0.95, 0.04]}>
          <mesh geometry={g.box} material={m.trimDark} scale={[1.3, 1.1, 0.06]} />
          <mesh geometry={g.plane} material={m.darkGlass} position={[0, 0, 0.04]} scale={[1.15, 0.95, 1]} />
          <Instances geometry={g.box} material={m.iron} limit={8}>
            {Array.from({ length: 7 }, (_, i) => (
              <Instance key={i} position={[-0.5 + i * 0.166, 0, 0.12]} scale={[0.02, 1.0, 0.02]} />
            ))}
          </Instances>
        </group>
      ))}
      {/* Parlor door */}
      <group position={[doorX, steps * rise, 0]}>
        <mesh geometry={g.box} material={m.stoneLight} position={[0, 1.25, 0.08]} scale={[1.6, 2.5, 0.14]} />
        <mesh geometry={g.box} material={m.woodDark} position={[0, 1.05, 0.12]} scale={[1.15, 2.1, 0.06]} />
        <mesh geometry={g.plane} material={m.bulb} position={[0, 2.25, 0.16]} scale={[1.0, 0.22, 1]} />
        <mesh geometry={g.box} material={m.stoneLight} position={[0, 2.62, 0.2]} scale={[1.8, 0.16, 0.3]} castShadow />
        <mesh geometry={g.box} material={m.snow} position={[0, 2.73, 0.2]} scale={[1.8, 0.06, 0.28]} />
        {/* winter wreath and house number */}
        <mesh material={m.leaf} position={[0, 1.45, 0.17]}>
          <torusGeometry args={[0.2, 0.07, 8, 20]} />
        </mesh>
        <mesh geometry={g.sphere} position={[0, 1.27, 0.24]} scale={0.06}>
          <meshBasicMaterial color="#c8382c" />
        </mesh>
        <mesh geometry={g.box} material={m.brass} position={[0.68, 1.7, 0.17]} scale={[0.16, 0.22, 0.02]} />
      </group>
      {/* Steps */}
      {Array.from({ length: steps }, (_, i) => {
        const y = (i + 0.5) * rise;
        const z = (steps - i) * run - run / 2;
        return (
          <group key={i}>
            <mesh geometry={g.box} material={m.stoneLight} position={[doorX, y, z / 2 + 0.01]} scale={[1.7, rise, z + 0.02]} castShadow receiveShadow />
            <mesh geometry={g.box} material={m.snow} position={[doorX - 0.25, (i + 1) * rise + 0.02, z - run / 2]} scale={[1.05, 0.05, run * 0.9]} />
          </group>
        );
      })}
      {/* Iron railings along both sides */}
      {[-1, 1].map((side) => (
        <group key={side} position={[doorX + side * 0.85, 0, 0]}>
          <mesh
            geometry={g.box}
            material={m.iron}
            position={[0, steps * rise * 0.5 + 0.9, (steps * run) / 2]}
            rotation={[Math.atan2(steps * rise, steps * run), 0, 0]}
            scale={[0.05, 0.05, Math.hypot(steps * rise, steps * run) + 0.2]}
            castShadow
          />
          <mesh geometry={g.box} material={m.iron} position={[0, 0.55, steps * run]} scale={[0.07, 1.1, 0.07]} />
          <mesh geometry={g.sphere} material={m.iron} position={[0, 1.14, steps * run]} scale={0.11} />
          <mesh geometry={g.sphere} material={m.snow} position={[0, 1.2, steps * run]} scale={[0.1, 0.05, 0.1]} />
        </group>
      ))}
    </group>
  );
}

function PlainGround({ width, seed }: { width: number; seed: number }) {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const lit = seed % 2 === 0;
  return (
    <group>
      <mesh geometry={g.box} material={m.trimDark} position={[0, 1.5, 0.06]} scale={[width - 0.6, 2.6, 0.1]} />
      <mesh geometry={g.plane} material={lit ? m.bulb : m.darkGlass} position={[-width * 0.15, 1.6, 0.12]} scale={[width * 0.5, 1.8, 1]} />
      {/* roll-down gate, half open */}
      <mesh geometry={g.box} material={m.iron} position={[-width * 0.15, 2.6, 0.16]} scale={[width * 0.52, 0.8, 0.04]} />
      <mesh geometry={g.box} material={m.woodDark} position={[width * 0.3, 1.25, 0.12]} scale={[0.95, 2.3, 0.06]} />
    </group>
  );
}

/** The block, west to east. Storefront (x=0) and studio (x=7.2) ground floors are custom components. */
export const BLOCK: BuildingSpec[] = [
  { x: -19.4, width: 6.4, height: 12.2, kind: "brick", palette: "dark", ground: "plain", seed: 3, fireEscape: true, setback: -0.1 },
  { x: -13.1, width: 6.2, height: 10.4, kind: "brownstone", ground: "stoop", seed: 17, setback: 0.15 },
  { x: -6.9, width: 6.2, height: 10.8, kind: "brownstone", ground: "stoop", seed: 29, setback: 0.15 },
  { x: 0, width: 6.8, height: 12.6, kind: "brick", palette: "red", ground: "custom", seed: 41, fireEscape: true },
  { x: 7.2, width: 7.2, height: 11.4, kind: "brick", palette: "brown", ground: "custom", seed: 53, setback: -0.05 },
  { x: 14.2, width: 6.6, height: 10.2, kind: "brownstone", ground: "stoop", seed: 67, setback: 0.15 },
  { x: 20.8, width: 6.2, height: 13.2, kind: "brick", palette: "red", ground: "plain", seed: 79, fireEscape: true },
];
