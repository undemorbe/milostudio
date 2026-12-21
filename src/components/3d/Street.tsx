"use client";

import { Instance, Instances } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { sharedGeometry, sharedMaterials } from "./materials";
import { SIDEWALK_D, SNOW_BANKS } from "@/game/world";
import { seeded } from "./rng";
import { radialTexture, sidewalkTexture } from "./textures";
import { Toon, toon } from "./toon";

const LENGTH = 70;

export function Street() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const sidewalk = useMemo(() => {
    const t = sidewalkTexture().clone();
    t.repeat.set(LENGTH / 6.4, 1);
    t.needsUpdate = true;
    return t;
  }, []);
  const banks = SNOW_BANKS;

  return (
    <group>
      {/* Sidewalk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, SIDEWALK_D / 2]} receiveShadow>
        <planeGeometry args={[LENGTH, SIDEWALK_D]} />
        <Toon map={sidewalk} />
      </mesh>
      {/* Curb */}
      <mesh geometry={g.box} material={m.stoneLight} position={[0, 0.075, SIDEWALK_D + 0.08]} scale={[LENGTH, 0.15, 0.16]} receiveShadow />
      {/* Road: packed snow over asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, SIDEWALK_D + 5]} receiveShadow>
        <planeGeometry args={[LENGTH, 10]} />
        <Toon color="#5b6372" />
      </mesh>
      {/* Packed-snow tire tracks */}
      {[SIDEWALK_D + 1.6, SIDEWALK_D + 2.5, SIDEWALK_D + 5.2, SIDEWALK_D + 6.1].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, z]} receiveShadow>
          <planeGeometry args={[LENGTH, 0.42]} />
          <Toon color="#8f98a8" />
        </mesh>
      ))}
      {/* Snow banks along the curb */}
      <Instances geometry={g.sphere} material={m.snow} limit={banks.length} receiveShadow>
        {banks.map((b, i) => (
          <Instance key={i} position={[b.x, 0.12, b.z]} scale={[b.sx, b.sy, b.sz]} />
        ))}
      </Instances>
      {/* Snow line at the base of the buildings */}
      <mesh geometry={g.box} material={m.snow} position={[0, 0.17, 0.12]} scale={[LENGTH, 0.06, 0.25]} />
    </group>
  );
}

/** Classic Brooklyn post lamp with a warm lantern. */
export function StreetLamp({ x, z = SIDEWALK_D - 0.45, withLight = true, sticker = false }: { x: number; z?: number; withLight?: boolean; sticker?: boolean }) {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const glow = useMemo(() => radialTexture("lamp-glow", "rgba(255,214,150,0.55)", "rgba(255,214,150,0)"), []);
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={g.cyl} material={m.ironGreen} position={[0, 0.35, 0]} scale={[0.26, 0.7, 0.26]} castShadow />
      <mesh geometry={g.cyl} material={m.ironGreen} position={[0, 2.2, 0]} scale={[0.1, 4.0, 0.1]} castShadow />
      <mesh geometry={g.cyl} material={m.ironGreen} position={[0, 4.25, 0]} scale={[0.2, 0.12, 0.2]} />
      {/* lantern */}
      <mesh geometry={g.cyl} material={m.bulb} position={[0, 4.55, 0]} scale={[0.32, 0.45, 0.32]} />
      <mesh geometry={g.cyl} material={m.ironGreen} position={[0, 4.82, 0]} scale={[0.46, 0.08, 0.46]} castShadow />
      <mesh geometry={g.sphere} material={m.snow} position={[0, 4.88, 0]} scale={[0.44, 0.1, 0.44]} />
      <sprite position={[0, 4.55, 0.02]} scale={[2.2, 2.2, 1]}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      {sticker && (
        // Milo's cobalt tag, stuck on the post at eye level
        <mesh geometry={g.box} material={m.screen} position={[0, 1.45, 0.052]} rotation={[0, 0, 0.12]} scale={[0.09, 0.13, 0.006]} />
      )}
      {withLight && <pointLight position={[0, 4.3, 0.2]} color="#ffc27a" intensity={10} distance={6.5} decay={1.5} castShadow={false} />}
    </group>
  );
}

export function Hydrant({ x, z }: { x: number; z: number }) {
  const g = sharedGeometry();
  const m = sharedMaterials();
  return (
    <group position={[x, 0.15, z]}>
      <mesh geometry={g.cyl} position={[0, 0.3, 0]} scale={[0.24, 0.6, 0.24]} castShadow>
        <Toon color="#a63a2f" />
      </mesh>
      <mesh geometry={g.sphere} position={[0, 0.62, 0]} scale={[0.26, 0.2, 0.26]}>
        <Toon color="#a63a2f" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.cyl} position={[s * 0.16, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.1, 0.12, 0.1]}>
          <Toon color="#c9b26a" />
        </mesh>
      ))}
      <mesh geometry={g.sphere} material={m.snow} position={[0, 0.74, 0]} scale={[0.22, 0.08, 0.22]} />
    </group>
  );
}

export function NewspaperBoxes({ x, z }: { x: number; z: number }) {
  const g = sharedGeometry();
  const m = sharedMaterials();
  const colors = ["#2457a6", "#c7c2b4", "#b3362b"];
  return (
    <group position={[x, 0.15, z]} rotation={[0, 0.08, 0]}>
      {colors.map((c, i) => (
        <group key={c} position={[i * 0.52, 0, 0]}>
          <mesh geometry={g.box} position={[0, 0.5, 0]} scale={[0.46, 0.9, 0.42]} castShadow>
            <Toon color={c} />
          </mesh>
          <mesh geometry={g.plane} material={m.darkGlass} position={[0, 0.7, 0.215]} scale={[0.34, 0.28, 1]} />
          <mesh geometry={g.box} material={m.iron} position={[0, 0.03, 0]} scale={[0.3, 0.06, 0.3]} />
          <mesh geometry={g.box} material={m.snow} position={[0, 0.98, 0]} scale={[0.44, 0.06, 0.4]} />
        </group>
      ))}
    </group>
  );
}

export function Bicycle({ x, z, rot = 0 }: { x: number; z: number; rot?: number }) {
  const m = sharedMaterials();
  const tube = useMemo(() => toon({ color: "#2b4c74" }), []);
  const g = sharedGeometry();
  return (
    <group position={[x, 0.15, z]} rotation={[0, rot, 0.06]}>
      {[-0.52, 0.52].map((wx) => (
        <mesh key={wx} position={[wx, 0.34, 0]} material={m.iron} castShadow>
          <torusGeometry args={[0.32, 0.025, 8, 32]} />
        </mesh>
      ))}
      <mesh geometry={g.cyl} material={tube} position={[-0.1, 0.5, 0]} rotation={[0, 0, 1.2]} scale={[0.04, 0.8, 0.04]} />
      <mesh geometry={g.cyl} material={tube} position={[0.25, 0.48, 0]} rotation={[0, 0, -0.9]} scale={[0.04, 0.65, 0.04]} />
      <mesh geometry={g.cyl} material={tube} position={[0.08, 0.72, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.04, 0.6, 0.04]} />
      <mesh geometry={g.box} material={m.trimDark} position={[-0.22, 0.86, 0]} scale={[0.22, 0.05, 0.1]} />
      <mesh geometry={g.cyl} material={m.iron} position={[0.45, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.03, 0.45, 0.03]} />
      <group position={[0.45, 0.9, 0.17]}>
        <Tote />
      </group>
      <mesh geometry={g.box} material={m.snow} position={[-0.22, 0.9, 0]} scale={[0.2, 0.04, 0.09]} />
    </group>
  );
}

export function MilkCrates({ x, z }: { x: number; z: number }) {
  const g = sharedGeometry();
  const m = sharedMaterials();
  const stack: { p: [number, number, number]; c: string; r: number }[] = [
    { p: [0, 0.18, 0], c: "#2b5d8a", r: 0.1 },
    { p: [0.5, 0.18, 0.05], c: "#a8332a", r: -0.05 },
    { p: [0.22, 0.5, 0.02], c: "#c9a63a", r: 0.3 },
  ];
  return (
    <group position={[x, 0.15, z]}>
      {stack.map((s, i) => (
        <group key={i} position={s.p} rotation={[0, s.r, 0]}>
          <mesh geometry={g.box} scale={[0.42, 0.32, 0.42]} castShadow>
            <Toon color={s.c} />
          </mesh>
          <mesh geometry={g.box} material={m.snow} position={[0, 0.17, 0]} scale={[0.4, 0.03, 0.4]} />
        </group>
      ))}
    </group>
  );
}

export function TrashCan({ x, z }: { x: number; z: number }) {
  const g = sharedGeometry();
  const m = sharedMaterials();
  return (
    <group position={[x, 0.15, z]}>
      <mesh geometry={g.cyl} position={[0, 0.45, 0]} scale={[0.55, 0.9, 0.55]} castShadow>
        <Toon color="#2c4a3a" />
      </mesh>
      <mesh geometry={g.sphere} material={m.snow} position={[0, 0.92, 0]} scale={[0.5, 0.12, 0.5]} />
    </group>
  );
}

/** Bare winter street tree in a snowy tree pit, branches grown from a seed. */
export function Tree({ x, z, seed = 1 }: { x: number; z: number; seed?: number }) {
  const g = sharedGeometry();
  const m = sharedMaterials();
  const bark = useMemo(() => toon({ color: "#2a211c" }), []);
  const branches = useMemo(() => {
    const r = seeded(seed * 9301);
    const out: { pos: THREE.Vector3; quat: THREE.Quaternion; len: number; rad: number }[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const grow = (from: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
      const to = from.clone().addScaledVector(dir, len);
      out.push({ pos: from.clone().add(to).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(up, dir), len, rad });
      if (depth === 0) return;
      const n = depth > 2 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const d = dir
          .clone()
          .add(new THREE.Vector3((r() - 0.5) * 1.3, r() * 0.35, (r() - 0.5) * 0.9))
          .normalize();
        grow(to, d, len * (0.62 + r() * 0.15), rad * 0.62, depth - 1);
      }
    };
    grow(new THREE.Vector3(0, 0, 0), up.clone(), 2.6, 0.13, 4);
    return out;
  }, [seed]);
  return (
    <group position={[x, 0.15, z]}>
      <Instances geometry={g.cyl} material={bark} limit={branches.length} castShadow>
        {branches.map((b, i) => (
          <Instance key={i} position={b.pos} quaternion={b.quat} scale={[b.rad * 2, b.len, b.rad * 2]} />
        ))}
      </Instances>
      {/* tree pit guard + snow */}
      <mesh geometry={g.box} material={m.snow} position={[0, 0.03, 0]} scale={[1.2, 0.06, 1.2]} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.box} material={m.iron} position={[s * 0.62, 0.2, 0]} scale={[0.03, 0.4, 1.24]} />
      ))}
    </group>
  );
}

/** Someone built Milo a twin: three snowballs, coal eyes, a cream beanie. */
export function Snowman({ x, z }: { x: number; z: number }) {
  const g = sharedGeometry();
  const m = sharedMaterials();
  const beanie = useMemo(() => toon({ color: "#f3e7cc" }), []);
  const carrot = useMemo(() => toon({ color: "#e0793a" }), []);
  return (
    <group position={[x, 0.15, z]} rotation={[0, -0.35, 0]}>
      <mesh geometry={g.sphere} material={m.snow} position={[0, 0.3, 0]} scale={[0.7, 0.6, 0.7]} castShadow />
      <mesh geometry={g.sphere} material={m.snow} position={[0, 0.76, 0]} scale={0.5} castShadow />
      <mesh geometry={g.sphere} material={m.snow} position={[0, 1.12, 0]} scale={0.36} castShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.sphere} material={m.iron} position={[s * 0.06, 1.16, 0.16]} scale={0.035} />
      ))}
      <mesh material={carrot} position={[0, 1.1, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.03, 0.16, 8]} />
      </mesh>
      {/* the giveaway: a cream beanie with a rolled cuff */}
      <mesh geometry={g.cyl} material={beanie} position={[0, 1.26, 0]} scale={[0.34, 0.08, 0.34]} />
      <mesh geometry={g.sphere} material={beanie} position={[0, 1.31, -0.01]} scale={[0.31, 0.24, 0.31]} />
      {/* twig arms */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.cyl} material={m.woodDark} position={[s * 0.36, 0.86, 0]} rotation={[0, 0, s * 1.0]} scale={[0.025, 0.42, 0.025]} />
      ))}
    </group>
  );
}

/** A canvas deli tote hung on the handlebars. */
export function Tote() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  return (
    <group>
      <mesh geometry={g.box} material={m.paper} position={[0, -0.18, 0]} scale={[0.26, 0.3, 0.05]} castShadow />
      <mesh geometry={g.box} position={[0, -0.18, 0.027]} scale={[0.12, 0.12, 0.005]}>
        <Toon color="#b3362b" />
      </mesh>
      <mesh material={m.paper} position={[0, 0.0, 0]}>
        <torusGeometry args={[0.07, 0.008, 6, 16, Math.PI]} />
      </mesh>
    </group>
  );
}
