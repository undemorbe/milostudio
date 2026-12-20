"use client";

import { Instance, Instances } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { getSceneState, sceneActions, type HotspotId } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";
import { sharedGeometry, sharedMaterials } from "./materials";
import { useQuality } from "./quality";
import { awningTexture, signTexture } from "./textures";

const ROOM_D = 3.4;
const ROOM_H = 3.2;

/** Pointer handlers shared by every hotspot mesh: highlight, cursor, sound, navigate. */
export function useHotspot(id: HotspotId, href: string) {
  const router = useRouter();
  return useMemo(
    () => ({
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        sceneActions.setHovered(id);
        document.body.style.cursor = "pointer";
        playSfx("tick");
      },
      onPointerOut: () => {
        sceneActions.setHovered(null);
        document.body.style.cursor = "";
      },
      onClick: (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        document.body.style.cursor = "";
        playSfx("open");
        router.push(href);
      },
    }),
    [id, href, router],
  );
}

/** Eases an emissive glow when the hotspot is hovered (from the 3D view or from the HTML folder cards). */
function useHoverGlow(id: HotspotId, mat: THREE.MeshStandardMaterial, base: number, hover: number) {
  const state = useRef({ value: base, mat });
  useEffect(() => {
    state.current.mat = mat;
  }, [mat]);
  useFrame((_, dt) => {
    const s = state.current;
    const target = getSceneState().hovered === id ? hover : base;
    s.value += (target - s.value) * Math.min(1, dt * 8);
    s.mat.emissiveIntensity = s.value;
  });
}

type ShopProps = {
  x: number;
  width: number;
  hotspot: HotspotId;
  href: string;
  sign: THREE.Texture;
  awning?: THREE.Texture;
  lightColor: string;
  children: ReactNode;
  glassDecal?: THREE.Texture;
  doorSide: 1 | -1;
};

/** Open ground-floor room with real depth: pillars, glass, sign band, awning, interior and its own light. */
function Shop({ x, width, hotspot, href, sign, awning, lightColor, children, glassDecal, doorSide }: ShopProps) {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const { tier } = useQuality();
  const handlers = useHotspot(hotspot, href);
  const signMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: sign, emissive: "#ffffff", emissiveMap: sign, emissiveIntensity: 0.35, roughness: 0.6 }),
    [sign],
  );
  useHoverGlow(hotspot, signMat, 0.35, 0.95);

  const inner = width - 0.6;
  const doorW = 1.05;
  const glassW = inner - doorW - 0.15;
  const glassX = (-doorSide * (doorW + 0.15)) / 2;
  const doorX = doorSide * (inner / 2 - doorW / 2);

  return (
    <group position={[x, 0, 0]}>
      {/* Room shell */}
      <mesh geometry={g.box} material={m.warmWall} position={[0, ROOM_H / 2, -ROOM_D]} scale={[inner, ROOM_H, 0.1]} receiveShadow />
      <mesh geometry={g.box} material={m.tile} position={[0, 0.02, -ROOM_D / 2]} scale={[inner, 0.04, ROOM_D]} receiveShadow />
      <mesh geometry={g.box} material={m.warmWall} position={[0, ROOM_H - 0.02, -ROOM_D / 2]} scale={[inner, 0.04, ROOM_D]} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.box} material={m.warmWall} position={[(s * inner) / 2, ROOM_H / 2, -ROOM_D / 2]} scale={[0.06, ROOM_H, ROOM_D]} />
      ))}
      {/* Pillars and bulkhead */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.box} material={m.trimDark} position={[(s * (width - 0.3)) / 2, ROOM_H / 2, 0]} scale={[0.3, ROOM_H, 0.3]} castShadow />
      ))}
      <mesh geometry={g.box} material={m.trimDark} position={[glassX, 0.3, 0]} scale={[glassW, 0.6, 0.2]} castShadow />
      <mesh geometry={g.box} material={m.trimDark} position={[0, 2.62, 0.02]} scale={[inner, 0.08, 0.12]} />
      {/* Mullion between glass and door */}
      <mesh geometry={g.box} material={m.trimDark} position={[doorX - doorSide * (doorW / 2 + 0.07), 1.3, 0]} scale={[0.1, 2.6, 0.12]} />

      {/* Glass: clickable target for the whole window */}
      <mesh geometry={g.plane} material={m.shopGlass} position={[glassX, 1.6, 0.01]} scale={[glassW, 2.0, 1]} {...handlers} />
      {glassDecal && (
        <mesh geometry={g.plane} position={[glassX, 1.55, 0.02]} scale={[glassW * 0.9, glassW * 0.9 * 0.5, 1]}>
          <meshBasicMaterial map={glassDecal} transparent toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {/* Door */}
      <group position={[doorX, 0, 0]}>
        <mesh geometry={g.box} material={m.woodDark} position={[0, 1.25, -0.04]} scale={[doorW, 2.5, 0.06]} />
        <mesh geometry={g.plane} material={m.shopGlass} position={[0, 1.55, 0]} scale={[doorW * 0.7, 1.4, 1]} />
        <mesh geometry={g.box} material={m.trimCream} position={[-doorSide * 0.38, 1.15, 0.02]} scale={[0.04, 0.22, 0.04]} />
      </group>

      {/* Sign band */}
      <mesh geometry={g.box} material={m.trimDark} position={[0, 2.95, 0.12]} scale={[width - 0.1, 0.62, 0.22]} castShadow />
      <mesh geometry={g.plane} material={signMat} position={[0, 2.95, 0.235]} scale={[width - 0.5, 0.5, 1]} {...handlers} />
      <mesh geometry={g.box} material={m.snow} position={[0, 3.3, 0.14]} scale={[width - 0.1, 0.07, 0.26]} />

      {/* Awning */}
      {awning && (
        <group position={[glassX, 2.55, 0.15]}>
          <mesh rotation={[0.55, 0, 0]} position={[0, -0.15, 0.4]} castShadow>
            <planeGeometry args={[glassW + 0.3, 0.95]} />
            <meshStandardMaterial map={awning} roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={g.box} material={m.snow} rotation={[0.55, 0, 0]} position={[0, -0.12, 0.42]} scale={[glassW + 0.25, 0.04, 0.85]} />
          <mesh position={[0, -0.47, 0.82]}>
            <planeGeometry args={[glassW + 0.3, 0.22]} />
            <meshStandardMaterial map={awning} roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {/* Interior light spilling onto the sidewalk */}
      <pointLight position={[0, 2.2, -1.2]} color={lightColor} intensity={tier === "high" ? 9 : 7} distance={9} decay={1.6} />
      {children}
    </group>
  );
}

/** Episode #01 storefront: an appetizing counter in Milo's concept palette (not the real shop's signage). */
export function EpisodeStorefront() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const sign = useMemo(
    () =>
      signTexture("episode-sign", {
        w: 1260,
        h: 100,
        bg: "#f3ebdd",
        fg: "#b3362b",
        lines: [{ text: "APPETIZING · SMOKED FISH", size: 62, y: 54, tracking: 6 }],
      }),
    [],
  );
  const awning = useMemo(() => awningTexture("episode", "#1d2a44", "#22314f", "BAGELS · SPREADS · CATERING"), []);
  const jars = useMemo(() => {
    const out: { p: [number, number, number]; c: string }[] = [];
    const colors = ["#e8846b", "#d9c08a", "#9db07a", "#f3ebdd", "#c96a4e"];
    for (let shelf = 0; shelf < 3; shelf++) for (let i = 0; i < 12; i++) out.push({ p: [-2.4 + i * 0.42, 1.05 + shelf * 0.55, -3.22], c: colors[(i + shelf * 2) % colors.length] });
    return out;
  }, []);
  return (
    <Shop x={0} width={6.8} hotspot="storefront" href="/active-jobs" sign={sign} awning={awning} lightColor="#ffc98a" doorSide={1}>
      {/* Shelves of jars and tins */}
      {[0, 1, 2].map((s) => (
        <mesh key={s} geometry={g.box} material={m.wood} position={[0, 0.88 + s * 0.55, -3.22]} scale={[5.4, 0.04, 0.3]} />
      ))}
      <Instances geometry={g.cyl} limit={jars.length}>
        <meshStandardMaterial roughness={0.35} />
        {jars.map((j, i) => (
          <Instance key={i} position={j.p} scale={[0.22, 0.32, 0.22]} color={j.c} />
        ))}
      </Instances>
      {/* Deli counter with glass case */}
      <mesh geometry={g.box} material={m.wood} position={[-0.4, 0.55, -1.7]} scale={[4.2, 1.1, 0.7]} castShadow />
      <mesh geometry={g.box} material={m.shopGlass} position={[-0.4, 1.35, -1.7]} scale={[4.2, 0.5, 0.66]} />
      <Instances geometry={g.box} limit={8}>
        <meshStandardMaterial roughness={0.5} />
        {["#e8846b", "#f0d9b5", "#e8846b", "#c9a46c", "#f3ebdd", "#e8846b", "#d9b38a"].map((c, i) => (
          <Instance key={i} position={[-2.2 + i * 0.58, 1.16, -1.7]} scale={[0.46, 0.1, 0.4]} color={c} />
        ))}
      </Instances>
      {/* Pendant lamps */}
      {[-1.6, 0, 1.6].map((px) => (
        <group key={px} position={[px, 2.6, -1.6]}>
          <mesh geometry={g.cyl} material={m.iron} position={[0, 0.3, 0]} scale={[0.01, 0.6, 0.01]} />
          <mesh geometry={g.sphere} material={m.bulb} scale={0.16} />
        </group>
      ))}
    </Shop>
  );
}

/** Milo's studio: desk, cobalt screens, pinboard of sketches. Click = start a project. */
export function StudioFront() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const sign = useMemo(
    () =>
      signTexture("studio-sign", {
        w: 1340,
        h: 100,
        bg: "#14161a",
        fg: "#e9e0cf",
        lines: [{ text: "MILO VISUAL LAB", size: 58, y: 50, tracking: 14 }],
      }),
    [],
  );
  const decal = useMemo(
    () =>
      signTexture("studio-decal", {
        w: 1024,
        h: 512,
        bg: "transparent",
        fg: "#f4f5f7",
        lines: [
          { text: "OPEN FOR WORK", size: 64, y: 360, weight: 700, tracking: 12 },
          { text: "WEBSITES · MERCH · IDENTITY", size: 34, y: 430, weight: 600, tracking: 8, color: "#e9e0cf" },
        ],
      }),
    [],
  );
  const sketches = ["#f3ebdd", "#e8846b", "#afc7df", "#f2b66d", "#e9e0cf", "#3b82f6", "#f3ebdd", "#b3362b"];
  return (
    <Shop x={7.2} width={7.2} hotspot="studio" href="/client-brief" sign={sign} lightColor="#ffd6a0" glassDecal={decal} doorSide={1}>
      {/* Desk, two screens, lamp */}
      <mesh geometry={g.box} material={m.wood} position={[-0.8, 0.76, -2.3]} scale={[2.8, 0.06, 0.9]} castShadow />
      {[-2, 0.4].map((lx) => (
        <mesh key={lx} geometry={g.box} material={m.iron} position={[lx, 0.38, -2.3]} scale={[0.05, 0.76, 0.8]} />
      ))}
      {[-1.5, -0.4].map((sx, i) => (
        <group key={sx} position={[sx, 1.12, -2.55]} rotation={[0, i ? -0.18 : 0.18, 0]}>
          <mesh geometry={g.box} material={m.trimDark} scale={[0.95, 0.6, 0.04]} />
          <mesh geometry={g.plane} material={m.screen} position={[0, 0, 0.025]} scale={[0.88, 0.53, 1]} />
          <mesh geometry={g.box} material={m.trimDark} position={[0, -0.38, 0]} scale={[0.06, 0.2, 0.06]} />
        </group>
      ))}
      <pointLight position={[-1, 1.2, -2.0]} color="#5b9bff" intensity={1.6} distance={3} decay={2} />
      <group position={[0.25, 0.79, -2.5]}>
        <mesh geometry={g.cyl} material={m.iron} position={[0, 0.25, 0]} scale={[0.02, 0.5, 0.02]} />
        <mesh geometry={g.sphere} material={m.bulb} position={[0.05, 0.52, 0.05]} scale={0.09} />
      </group>
      {/* Chair */}
      <mesh geometry={g.box} material={m.trimDark} position={[-0.9, 0.48, -1.55]} scale={[0.5, 0.06, 0.5]} />
      <mesh geometry={g.box} material={m.trimDark} position={[-0.9, 0.85, -1.32]} scale={[0.5, 0.7, 0.05]} />
      {/* Pinboard of sketches */}
      <mesh geometry={g.box} material={m.woodDark} position={[1.6, 1.75, -3.3]} scale={[2.2, 1.3, 0.04]} />
      <Instances geometry={g.plane} limit={sketches.length}>
        <meshStandardMaterial roughness={0.9} />
        {sketches.map((c, i) => (
          <Instance key={i} position={[0.85 + (i % 4) * 0.5, 2.1 - Math.floor(i / 4) * 0.62, -3.27]} rotation={[0, 0, ((i * 37) % 9) * 0.02 - 0.08]} scale={[0.36, 0.48, 1]} color={c} />
        ))}
      </Instances>
      {/* Plant */}
      <mesh geometry={g.cyl} material={m.trimCream} position={[2.6, 0.25, -2.6]} scale={[0.4, 0.5, 0.4]} />
      <mesh geometry={g.sphere} position={[2.6, 0.85, -2.6]} scale={[0.7, 0.8, 0.7]}>
        <meshStandardMaterial color="#2f5a3a" roughness={0.9} />
      </mesh>
    </Shop>
  );
}

/** Sidewalk cellar doors (a very New York detail), padlocked. Click = 00_ARCHIVE. */
export function CellarDoors() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const handlers = useHotspot("cellar", "/archive");
  const plate = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3f46", roughness: 0.45, metalness: 0.8, emissive: "#f2b66d", emissiveIntensity: 0 }), []);
  useHoverGlow("cellar", plate, 0, 0.18);
  return (
    <group position={[4.55, 0, 1.25]}>
      <mesh geometry={g.box} material={m.iron} position={[0, 0.08, 0]} scale={[1.75, 0.16, 1.55]} receiveShadow />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.42, 0.18, 0]} rotation={[0, 0, -s * 0.05]}>
          <mesh geometry={g.box} material={plate} scale={[0.8, 0.04, 1.45]} castShadow receiveShadow {...handlers} />
          {/* diamond plate ribs */}
          <Instances geometry={g.box} material={m.iron} limit={10}>
            {Array.from({ length: 9 }, (_, i) => (
              <Instance key={i} position={[0, 0.025, -0.62 + i * 0.155]} scale={[0.7, 0.01, 0.025]} />
            ))}
          </Instances>
        </group>
      ))}
      {/* Hasp + padlock */}
      <mesh geometry={g.box} material={m.iron} position={[0, 0.24, 0.35]} scale={[0.18, 0.03, 0.06]} />
      <mesh geometry={g.box} position={[0, 0.25, 0.42]} scale={[0.09, 0.03, 0.11]}>
        <meshStandardMaterial color="#b08a3e" metalness={0.8} roughness={0.35} />
      </mesh>
      {/* Swept snow around the frame */}
      <mesh geometry={g.box} material={m.snow} position={[-0.95, 0.06, 0]} scale={[0.25, 0.12, 1.6]} />
      <mesh geometry={g.box} material={m.snow} position={[0, 0.06, -0.86]} scale={[1.9, 0.1, 0.2]} />
    </group>
  );
}
