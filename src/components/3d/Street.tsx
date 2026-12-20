"use client";

import { Instance, Instances, MeshReflectorMaterial } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { sharedGeometry, sharedMaterials } from "./materials";
import { useQuality } from "./quality";
import { seeded } from "./rng";
import { radialTexture, roadTextures, sidewalkTexture } from "./textures";

const SIDEWALK_D = 3.2;
const LENGTH = 70;

export function Street() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const { tier } = useQuality();
  const sidewalk = useMemo(() => {
    const t = sidewalkTexture().clone();
    t.repeat.set(LENGTH / 6.4, 1);
    t.needsUpdate = true;
    return t;
  }, []);
  const road = useMemo(() => {
    const { map, rough } = roadTextures();
    const a = map.clone();
    const b = rough.clone();
    for (const t of [a, b]) {
      t.repeat.set(LENGTH / 14, 1);
      t.needsUpdate = true;
    }
    return { map: a, rough: b };
  }, []);

  const banks = useMemo(() => {
    const out: { p: [number, number, number]; s: [number, number, number] }[] = [];
    const r = seeded(7);
    for (let x = -30; x < 30; x += 0.9 + r() * 1.4) {
      // keep the crossing in front of the storefront clear
      if (x > -1.4 && x < 3.8) continue;
      out.push({ p: [x, 0.12, SIDEWALK_D - 0.25 + r() * 0.2], s: [0.9 + r() * 1.3, 0.3 + r() * 0.3, 0.55 + r() * 0.3] });
    }
    return out;
  }, []);

  return (
    <group>
      {/* Sidewalk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, SIDEWALK_D / 2]} receiveShadow>
        <planeGeometry args={[LENGTH, SIDEWALK_D]} />
        <meshStandardMaterial map={sidewalk} roughness={0.88} />
      </mesh>
      {/* Curb */}
      <mesh geometry={g.box} material={m.stoneLight} position={[0, 0.075, SIDEWALK_D + 0.08]} scale={[LENGTH, 0.15, 0.16]} receiveShadow />
      {/* Road: wet asphalt, reflective on capable devices */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, SIDEWALK_D + 5]} receiveShadow>
        <planeGeometry args={[LENGTH, 10]} />
        {tier === "high" ? (
          <MeshReflectorMaterial
            map={road.map}
            roughnessMap={road.rough}
            roughness={0.55}
            metalness={0.25}
            blur={[260, 90]}
            resolution={512}
            mixBlur={1.2}
            mixStrength={2.2}
            mirror={0.6}
            depthScale={0.6}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
            color="#3a414c"
          />
        ) : (
          <meshStandardMaterial map={road.map} roughnessMap={road.rough} roughness={0.4} metalness={0.35} color="#4a525e" />
        )}
      </mesh>
      {/* Snow banks along the curb */}
      <Instances geometry={g.sphere} material={m.snow} limit={banks.length} receiveShadow>
        {banks.map((b, i) => (
          <Instance key={i} position={b.p} scale={b.s} />
        ))}
      </Instances>
      {/* Snow line at the base of the buildings */}
      <mesh geometry={g.box} material={m.snow} position={[0, 0.17, 0.12]} scale={[LENGTH, 0.06, 0.25]} />
    </group>
  );
}

/** Classic Brooklyn post lamp with a warm lantern. */
export function StreetLamp({ x, z = SIDEWALK_D - 0.45, withLight = true }: { x: number; z?: number; withLight?: boolean }) {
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
      {withLight && <pointLight position={[0, 4.3, 0.2]} color="#ffc27a" intensity={14} distance={11} decay={1.5} castShadow={false} />}
    </group>
  );
}

export function Hydrant({ x, z }: { x: number; z: number }) {
  const g = sharedGeometry();
  const m = sharedMaterials();
  return (
    <group position={[x, 0.15, z]}>
      <mesh geometry={g.cyl} position={[0, 0.3, 0]} scale={[0.24, 0.6, 0.24]} castShadow>
        <meshStandardMaterial color="#a63a2f" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh geometry={g.sphere} position={[0, 0.62, 0]} scale={[0.26, 0.2, 0.26]}>
        <meshStandardMaterial color="#a63a2f" roughness={0.5} metalness={0.2} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.cyl} position={[s * 0.16, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.1, 0.12, 0.1]}>
          <meshStandardMaterial color="#c9b26a" roughness={0.4} metalness={0.6} />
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
            <meshStandardMaterial color={c} roughness={0.55} metalness={0.15} />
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
  const tube = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2b4c74", roughness: 0.4, metalness: 0.4 }), []);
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
            <meshStandardMaterial color={s.c} roughness={0.6} />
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
        <meshStandardMaterial color="#2c4a3a" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh geometry={g.sphere} material={m.snow} position={[0, 0.92, 0]} scale={[0.5, 0.12, 0.5]} />
    </group>
  );
}

/** Bare winter street tree in a snowy tree pit, branches grown from a seed. */
export function Tree({ x, z, seed = 1 }: { x: number; z: number; seed?: number }) {
  const g = sharedGeometry();
  const m = sharedMaterials();
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a211c", roughness: 0.95 }), []);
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

/** Distant rooftops and water towers fading into the snow haze: depth without a skyline cliché. */
export function DistantBlocks() {
  const g = sharedGeometry();
  const items = useMemo(() => {
    const out: { p: [number, number, number]; s: [number, number, number] }[] = [];
    const r = seeded(99);
    for (let row = 0; row < 3; row++) {
      for (let x = -45; x < 45; x += 4 + r() * 5) {
        const h = 12 + row * 5 + r() * (10 + row * 8);
        out.push({ p: [x, h / 2, -14 - row * 12 - r() * 4], s: [3.5 + r() * 5, h, 6] });
      }
    }
    return out;
  }, []);
  const windows = useMemo(() => {
    const out: [number, number, number][] = [];
    const r = seeded(5);
    for (const b of items) {
      const n = Math.floor(r() * 6);
      for (let i = 0; i < n; i++) out.push([b.p[0] + (r() - 0.5) * b.s[0] * 0.8, 2 + r() * (b.s[1] - 3), b.p[2] + 3.05]);
    }
    return out;
  }, [items]);
  return (
    <group>
      <Instances geometry={g.box} limit={items.length}>
        <meshStandardMaterial color="#1a2230" roughness={1} />
        {items.map((b, i) => (
          <Instance key={i} position={b.p} scale={b.s} />
        ))}
      </Instances>
      <Instances geometry={g.plane} limit={windows.length}>
        <meshBasicMaterial color="#e0a560" toneMapped={false} />
        {windows.map((p, i) => (
          <Instance key={i} position={p} scale={[0.5, 0.7, 1]} />
        ))}
      </Instances>
      {/* water towers: the one rooftop shape every New Yorker knows */}
      {[
        [-8, 0],
        [11, 1],
        [26, 2],
      ].map(([wx, i]) => {
        const b = items[(i * 7 + 3) % items.length];
        const top = items.reduce((best, it) => (Math.abs(it.p[0] - wx) < Math.abs(best.p[0] - wx) && it.p[2] > -20 ? it : best), b);
        return (
          <group key={wx} position={[top.p[0], top.s[1], top.p[2]]}>
            <mesh geometry={g.cyl} position={[0, 1.9, 0]} scale={[1.7, 2.0, 1.7]}>
              <meshStandardMaterial color="#2a2621" roughness={1} />
            </mesh>
            <mesh position={[0, 3.25, 0]}>
              <coneGeometry args={[0.95, 0.7, 16]} />
              <meshStandardMaterial color="#d9e2ee" roughness={1} />
            </mesh>
            {[-0.6, 0.6].map((lx) => (
              <mesh key={lx} geometry={g.box} position={[lx, 0.45, 0]} scale={[0.08, 0.9, 0.08]}>
                <meshStandardMaterial color="#1a1a1a" />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

/** Night sky dome: deep blue overhead, a faint sodium glow at the horizon from the rest of the city. */
export function SkyDome() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {},
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `varying vec3 vP;
          void main(){
            float h = clamp(vP.y, -0.1, 1.0);
            vec3 top = vec3(0.035, 0.055, 0.10);
            vec3 mid = vec3(0.10, 0.15, 0.23);
            vec3 glow = vec3(0.30, 0.24, 0.22);
            vec3 c = mix(mid, top, smoothstep(0.05, 0.6, h));
            c = mix(c, glow, smoothstep(0.18, 0.0, h) * 0.55);
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  return (
    <mesh material={mat} scale={120}>
      <sphereGeometry args={[1, 32, 16]} />
    </mesh>
  );
}
