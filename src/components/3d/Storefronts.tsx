"use client";

import { Instance, Instances } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { getInteractable, PROPS, type InteractableId } from "@/game/world";
import { exploreActions, getExploreUi, useExplore } from "@/lib/explore-store";
import { getSceneState, sceneActions, type HotspotId } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";
import { sharedGeometry, sharedMaterials } from "./materials";
import { useQuality } from "./quality";
import { awningTexture, checkerTexture, screenMockTexture, signTexture } from "./textures";
import { Toon, toon } from "./toon";

const ROOM_D = 3.4;
const ROOM_H = 3.2;

/**
 * Pointer handlers for anything clickable in the world.
 * Browsing: highlight + navigate. Walking: Milo walks over and uses it himself.
 */
export function useHotspot(id: InteractableId, href?: string) {
  const router = useRouter();
  return useMemo(
    () => ({
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (id === "storefront" || id === "studio" || id === "cellar") sceneActions.setHovered(id);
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
        const spot = getInteractable(id);
        if (getExploreUi().active && spot) {
          exploreActions.walkTo(spot.approach ?? { x: spot.x, z: spot.z }, id);
          return;
        }
        if (!href) return;
        playSfx("open");
        router.push(href);
      },
    }),
    [id, href, router],
  );
}

/** Eases an emissive glow when the hotspot is hovered (from the 3D view, the folder cards, or Milo standing next to it). */
function useHoverGlow(id: HotspotId, mat: THREE.MeshToonMaterial, base: number, hover: number) {
  const state = useRef({ value: base, mat });
  useEffect(() => {
    state.current.mat = mat;
  }, [mat]);
  useFrame((_, dt) => {
    const s = state.current;
    const on = getSceneState().hovered === id || getExploreUi().nearby === id;
    s.value += ((on ? hover : base) - s.value) * Math.min(1, dt * 8);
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
  floor: THREE.Material;
  children: ReactNode;
  glassDecal?: THREE.Texture;
};

/** Open ground-floor room with real depth: pillars, glass, sign band, awning, interior and its own light. Door on the right. */
function Shop({ x, width, hotspot, href, sign, awning, lightColor, floor, children, glassDecal }: ShopProps) {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const { tier } = useQuality();
  const handlers = useHotspot(hotspot, href);
  const signMat = useMemo(() => toon({ map: sign, emissive: "#ffffff", emissiveMap: sign, emissiveIntensity: 0.3 }), [sign]);
  useHoverGlow(hotspot, signMat, 0.3, 0.9);

  const inner = width - 0.6;
  const doorW = 1.05;
  const glassW = inner - doorW - 0.15;
  const glassX = -(doorW + 0.15) / 2;
  const doorX = inner / 2 - doorW / 2;

  return (
    <group position={[x, 0, 0]}>
      {/* Room shell */}
      <mesh geometry={g.box} material={m.warmWall} position={[0, ROOM_H / 2, -ROOM_D]} scale={[inner, ROOM_H, 0.1]} receiveShadow />
      <mesh geometry={g.box} material={floor} position={[0, 0.02, -ROOM_D / 2]} scale={[inner, 0.04, ROOM_D]} receiveShadow />
      <mesh geometry={g.box} material={m.warmWall} position={[0, ROOM_H - 0.02, -ROOM_D / 2]} scale={[inner, 0.04, ROOM_D]} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.box} material={m.warmWall} position={[(s * inner) / 2, ROOM_H / 2, -ROOM_D / 2]} scale={[0.06, ROOM_H, ROOM_D]} />
      ))}
      {/* Pillars, bulkhead, transom bar */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={g.box} material={m.trimDark} position={[(s * (width - 0.3)) / 2, ROOM_H / 2, 0]} scale={[0.3, ROOM_H, 0.3]} castShadow />
      ))}
      <mesh geometry={g.box} material={m.trimDark} position={[glassX, 0.3, 0]} scale={[glassW, 0.6, 0.2]} castShadow />
      <mesh geometry={g.box} material={m.trimDark} position={[0, 2.62, 0.02]} scale={[inner, 0.08, 0.12]} />
      <mesh geometry={g.box} material={m.trimDark} position={[doorX - (doorW / 2 + 0.07), 1.3, 0]} scale={[0.1, 2.6, 0.12]} />
      <mesh geometry={g.box} material={m.snow} position={[glassX, 0.62, 0.05]} scale={[glassW, 0.04, 0.16]} />

      {/* Glass: not a click target, so things behind it (the cat, the taped menu, the counter) stay clickable */}
      <mesh geometry={g.plane} material={m.shopGlass} position={[glassX, 1.6, 0.01]} scale={[glassW, 2.0, 1]} raycast={() => null} />
      {glassDecal && (
        <mesh geometry={g.plane} position={[glassX, 1.55, 0.02]} scale={[glassW * 0.9, glassW * 0.9 * 0.5, 1]}>
          <meshBasicMaterial map={glassDecal} transparent toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {/* Door with push bar, kick plate and a bell */}
      <group position={[doorX, 0, 0]} {...handlers}>
        <mesh geometry={g.box} material={m.woodDark} position={[0, 1.25, -0.04]} scale={[doorW, 2.5, 0.06]} />
        <mesh geometry={g.plane} material={m.shopGlass} position={[0, 1.55, 0]} scale={[doorW * 0.7, 1.4, 1]} />
        <mesh geometry={g.box} material={m.brass} position={[0, 0.2, 0.0]} scale={[doorW * 0.8, 0.22, 0.02]} />
        <mesh geometry={g.box} material={m.brass} position={[-0.38, 1.15, 0.03]} scale={[0.04, 0.24, 0.04]} />
        <mesh geometry={g.sphere} material={m.brass} position={[0.38, 2.42, 0.05]} scale={0.08} />
      </group>
      {/* Doormat */}
      <mesh geometry={g.box} position={[doorX, 0.165, 0.45]} scale={[0.9, 0.02, 0.5]}>
        <Toon color="#7a3b2c" />
      </mesh>

      {/* Sign band */}
      <mesh geometry={g.box} material={m.trimDark} position={[0, 2.95, 0.12]} scale={[width - 0.1, 0.62, 0.22]} castShadow />
      <mesh geometry={g.plane} material={signMat} position={[0, 2.95, 0.235]} scale={[width - 0.5, 0.5, 1]} {...handlers} />
      <mesh geometry={g.box} material={m.snow} position={[0, 3.3, 0.14]} scale={[width - 0.1, 0.07, 0.26]} />
      {/* Gooseneck sign lamps */}
      {[-0.3, 0.3].map((f) => (
        <group key={f} position={[f * width, 3.35, 0.24]}>
          <mesh geometry={g.cyl} material={m.ironGreen} position={[0, 0.05, 0.12]} rotation={[Math.PI / 2.6, 0, 0]} scale={[0.03, 0.34, 0.03]} />
          <mesh position={[0, 0.0, 0.3]} rotation={[Math.PI * 0.85, 0, 0]} material={m.ironGreen}>
            <coneGeometry args={[0.1, 0.12, 12, 1, true]} />
          </mesh>
          <mesh geometry={g.sphere} material={m.bulb} position={[0, -0.03, 0.3]} scale={0.06} />
        </group>
      ))}

      {/* Awning */}
      {awning && (
        <group position={[glassX, 2.55, 0.15]}>
          <mesh rotation={[0.55, 0, 0]} position={[0, -0.15, 0.4]} castShadow>
            <planeGeometry args={[glassW + 0.3, 0.95]} />
            <Toon map={awning} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={g.box} material={m.snow} rotation={[0.55, 0, 0]} position={[0, -0.12, 0.42]} scale={[glassW + 0.25, 0.04, 0.85]} />
          <mesh position={[0, -0.47, 0.82]}>
            <planeGeometry args={[glassW + 0.3, 0.22]} />
            <Toon map={awning} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {/* Interior light spilling onto the sidewalk */}
      <pointLight position={[0, 2.2, -1.2]} color={lightColor} intensity={tier === "high" ? 7 : 5} distance={5.2} decay={1.6} />
      {children}
    </group>
  );
}

/** Episode #01 storefront: an appetizing counter in Milo's concept palette (not the real shop's signage). */
export function EpisodeStorefront() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const sign = useMemo(
    () => signTexture("episode-sign", { w: 1260, h: 100, bg: "#f3ebdd", fg: "#b3362b", lines: [{ text: "APPETIZING · SMOKED FISH", size: 62, y: 54, tracking: 6 }] }),
    [],
  );
  const menuBoard = useMemo(
    () =>
      signTexture("episode-menu", {
        w: 1024,
        h: 384,
        bg: "#1f2a24",
        fg: "#f3ebdd",
        border: "#c9a46c",
        lines: [
          { text: "TODAY", size: 44, y: 62, weight: 700, tracking: 10, color: "#e8846b" },
          { text: "NOVA LOX · SABLE · WHITEFISH", size: 50, y: 150, weight: 700 },
          { text: "SCALLION · VEGGIE · PLAIN SPREADS", size: 44, y: 225, weight: 600 },
          { text: "BAGELS BAKED THIS MORNING", size: 40, y: 305, weight: 600, color: "#c9a46c" },
        ],
      }),
    [],
  );
  const awning = useMemo(() => awningTexture("episode", "#1d2a44", "#22314f", "BAGELS · SPREADS · CATERING"), []);
  const floor = useMemo(() => {
    const t = checkerTexture().clone();
    t.repeat.set(6, 3.4);
    t.needsUpdate = true;
    return toon({ map: t });
  }, []);
  const salmon = useMemo(() => toon({ color: "#ec8a62" }), []);
  const bagel = useMemo(() => toon({ color: "#d39a52" }), []);
  const jars = useMemo(() => {
    const out: { p: [number, number, number]; c: string; s: number }[] = [];
    const colors = ["#e8846b", "#d9c08a", "#9db07a", "#f3ebdd", "#c96a4e", "#7a9cc0"];
    for (let shelf = 0; shelf < 2; shelf++)
      for (let i = 0; i < 11; i++) out.push({ p: [-2.6 + i * 0.36, 0.98 + shelf * 0.5, -3.22], c: colors[(i * 3 + shelf) % colors.length], s: 0.85 + ((i * 7) % 3) * 0.12 });
    return out;
  }, []);
  const bagels = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let bin = 0; bin < 3; bin++) for (let i = 0; i < 7; i++) out.push([-2.7 + bin * 0.5 + ((i % 3) - 1) * 0.12, 0.78 + Math.floor(i / 3) * 0.05, -0.75 + ((i * 5) % 3) * 0.1]);
    return out;
  }, []);
  const menuHandlers = useHotspot("menu");
  const handlers = useHotspot("storefront", "/active-jobs");

  return (
    <Shop x={0} width={6.8} hotspot="storefront" href="/active-jobs" sign={sign} awning={awning} lightColor="#ffc98a" floor={floor}>
      {/* Back wall: menu board over shelves of jars and tins */}
      <mesh geometry={g.plane} position={[0.4, 2.45, -3.33]} scale={[2.6, 0.95, 1]}>
        <Toon map={menuBoard} emissive="#ffffff" emissiveMap={menuBoard} emissiveIntensity={0.25} />
      </mesh>
      {[0, 1].map((s) => (
        <mesh key={s} geometry={g.box} material={m.wood} position={[-0.6, 0.84 + s * 0.5, -3.22]} scale={[4.4, 0.04, 0.3]} />
      ))}
      <Instances geometry={g.cyl} limit={jars.length}>
        <Toon />
        {jars.map((j, i) => (
          <Instance key={i} position={j.p} scale={[0.2 * j.s, 0.3 * j.s, 0.2 * j.s]} color={j.c} />
        ))}
      </Instances>
      {/* Deli counter: wood front, glass case of fish, bagel baskets and a register on top */}
      <group position={[-0.2, 0, -1.75]} {...handlers}>
        <mesh geometry={g.box} material={m.wood} position={[0, 0.55, 0]} scale={[4.0, 1.1, 0.7]} castShadow />
        <mesh geometry={g.box} material={m.trimCream} position={[0, 0.25, 0.36]} scale={[4.0, 0.08, 0.02]} />
        <mesh geometry={g.box} material={m.shopGlass} position={[-0.4, 1.38, 0]} scale={[3.0, 0.52, 0.66]} />
        <mesh geometry={g.box} material={m.trimDark} position={[-0.4, 1.65, 0]} scale={[3.04, 0.03, 0.7]} />
        <Instances geometry={g.box} material={salmon} limit={8}>
          {Array.from({ length: 6 }, (_, i) => (
            <Instance key={i} position={[-1.6 + i * 0.48, 1.17, 0.02]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.04]} scale={[0.42, 0.06, 0.4]} color={["#ec8a62", "#f0d9b5", "#ec8a62", "#c9a46c", "#f3ebdd", "#e0a07a"][i]} />
          ))}
        </Instances>
        {/* register */}
        <group position={[1.6, 1.1, 0.05]} rotation={[0, -0.4, 0]}>
          <mesh geometry={g.box} material={m.trimDark} position={[0, 0.12, 0]} scale={[0.42, 0.24, 0.36]} castShadow />
          <mesh geometry={g.box} material={m.trimCream} position={[0, 0.3, -0.06]} rotation={[-0.4, 0, 0]} scale={[0.3, 0.16, 0.04]} />
        </group>
      </group>
      {/* Bagel bins under the window */}
      <group>
        {[0, 1, 2].map((b) => (
          <mesh key={b} geometry={g.box} material={m.woodLight} position={[-2.7 + b * 0.5, 0.68, -0.65]} scale={[0.46, 0.16, 0.42]} castShadow />
        ))}
        <Instances limit={bagels.length} material={bagel}>
          <torusGeometry args={[0.07, 0.035, 8, 14]} />
          {bagels.map((p, i) => (
            <Instance key={i} position={p} rotation={[-Math.PI / 2 + ((i % 3) - 1) * 0.2, 0, 0]} />
          ))}
        </Instances>
      </group>
      {/* Wall clock */}
      <group position={[2.3, 2.45, -3.33]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.trimCream}>
          <cylinderGeometry args={[0.22, 0.22, 0.04, 24]} />
        </mesh>
        <mesh geometry={g.box} material={m.iron} position={[0, 0.06, 0.03]} scale={[0.02, 0.13, 0.01]} />
        <mesh geometry={g.box} material={m.iron} position={[0.05, 0, 0.03]} rotation={[0, 0, -1]} scale={[0.02, 0.1, 0.01]} />
      </group>
      {/* Pendant lamps */}
      {[-1.6, 0, 1.6].map((px) => (
        <group key={px} position={[px, 2.6, -1.6]}>
          <mesh geometry={g.cyl} material={m.iron} position={[0, 0.3, 0]} scale={[0.01, 0.6, 0.01]} />
          <mesh position={[0, 0.02, 0]} material={m.ironGreen}>
            <coneGeometry args={[0.2, 0.16, 16, 1, true]} />
          </mesh>
          <mesh geometry={g.sphere} material={m.bulb} position={[0, -0.04, 0]} scale={0.1} />
        </group>
      ))}
      {/* The find: a handwritten paper menu taped to the inside of the glass */}
      <group position={[-1.3, 1.45, -0.03]} rotation={[0, 0, 0.05]} {...menuHandlers}>
        <mesh geometry={g.plane} material={m.paper} scale={[0.34, 0.46, 1]} />
        <Instances geometry={g.box} material={m.iron} limit={6}>
          {[0.12, 0.06, 0.0, -0.06, -0.12].map((y, i) => (
            <Instance key={y} position={[-0.02 + (i % 2) * 0.02, y, 0.004]} scale={[0.22 - (i % 3) * 0.04, 0.012, 0.002]} />
          ))}
        </Instances>
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={g.plane} position={[s * 0.15, 0.22, 0.003]} rotation={[0, 0, s * 0.5]} scale={[0.1, 0.035, 1]}>
            <meshBasicMaterial color="#efe3b8" transparent opacity={0.8} />
          </mesh>
        ))}
      </group>
    </Shop>
  );
}

/** A ginger cat curled up on a cushion in the studio window. Tail sways; head lifts when Milo is close. */
function StudioCat() {
  const g = sharedGeometry();
  const fur = useMemo(() => toon({ color: "#d98a45" }), []);
  const furLight = useMemo(() => toon({ color: "#f0c79a" }), []);
  const cushion = useMemo(() => toon({ color: "#8b3a3a" }), []);
  const tail = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const handlers = useHotspot("cat");
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const awake = getExploreUi().nearby === "cat";
    if (tail.current) tail.current.rotation.y = Math.sin(t * (awake ? 2.4 : 0.8)) * (awake ? 0.5 : 0.2);
    if (body.current) body.current.scale.y = 0.3 * (1 + Math.sin(t * 1.4) * 0.04);
    if (head.current) {
      const target = awake ? 0.5 : 0;
      head.current.rotation.x += (-target - head.current.rotation.x) * Math.min(1, dt * 4);
      head.current.position.y += ((awake ? 0.16 : 0.1) - head.current.position.y) * Math.min(1, dt * 4);
    }
  });
  return (
    // Window ledge behind the glass, in front of the cat's find point (world x from the map, shop at x=7.2).
    <group position={[(getInteractable("cat")?.x ?? 6) - 7.2, 0.66, -0.35]} {...handlers}>
      <mesh geometry={g.cyl} material={cushion} position={[0, 0.03, 0]} scale={[0.62, 0.07, 0.4]} />
      <mesh ref={body} geometry={g.sphere} material={fur} position={[0, 0.13, 0]} scale={[0.44, 0.3, 0.32]} castShadow />
      <mesh geometry={g.sphere} material={furLight} position={[0.06, 0.1, 0.1]} scale={[0.22, 0.14, 0.14]} />
      <group ref={head} position={[0.2, 0.1, 0.08]}>
        <mesh geometry={g.sphere} material={fur} scale={[0.2, 0.17, 0.18]} castShadow />
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.0 + s * 0.055, 0.09, 0]} rotation={[0, 0, -s * 0.3]} material={fur}>
            <coneGeometry args={[0.04, 0.08, 4]} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={g.box} position={[s * 0.045, 0.01, 0.088]} scale={[0.03, 0.006, 0.004]}>
            <meshBasicMaterial color="#2a1c14" />
          </mesh>
        ))}
      </group>
      <group ref={tail} position={[-0.2, 0.06, 0]}>
        <mesh material={fur} position={[-0.02, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.14, 0.035, 8, 16, Math.PI]} />
        </mesh>
      </group>
    </group>
  );
}

/** Milo's studio: desk with two screens of work in progress, merch rail, cup shelf, pinboard, the cat. */
export function StudioFront() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const sign = useMemo(() => signTexture("studio-sign", { w: 1340, h: 100, bg: "#14161a", fg: "#e9e0cf", lines: [{ text: "MILO VISUAL LAB", size: 58, y: 50, tracking: 14 }] }), []);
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
  const screens = useMemo(() => [screenMockTexture("a", "#b3362b"), screenMockTexture("b", "#1d2a44")], []);
  const floor = useMemo(() => toon({ color: "#b8875a" }), []);
  const rug = useMemo(() => toon({ color: "#b4553a" }), []);
  const sketches = ["#f3ebdd", "#e8846b", "#afc7df", "#f2b66d", "#e9e0cf", "#3b82f6", "#f3ebdd", "#b3362b"];
  const hoodies = ["#2c5a44", "#f3e7cc", "#b3362b", "#1d2a44"];
  const handlers = useHotspot("studio", "/client-brief");
  return (
    <Shop x={7.2} width={7.2} hotspot="studio" href="/client-brief" sign={sign} lightColor="#ffd6a0" glassDecal={decal} floor={floor}>
      <mesh geometry={g.box} material={rug} position={[-0.6, 0.05, -2.0]} scale={[3.0, 0.02, 1.8]} receiveShadow />
      {/* Desk, two screens showing work in progress, lamp, chair */}
      <group {...handlers}>
        <mesh geometry={g.box} material={m.woodLight} position={[-0.8, 0.76, -2.55]} scale={[2.8, 0.06, 0.9]} castShadow />
        {[-2.1, 0.5].map((lx) => (
          <mesh key={lx} geometry={g.box} material={m.iron} position={[lx, 0.38, -2.55]} scale={[0.05, 0.76, 0.8]} />
        ))}
        {[-1.45, -0.3].map((sx, i) => (
          <group key={sx} position={[sx, 1.15, -2.8]} rotation={[0, i ? -0.18 : 0.18, 0]}>
            <mesh geometry={g.box} material={m.trimDark} scale={[0.98, 0.64, 0.04]} />
            <mesh geometry={g.plane} position={[0, 0, 0.025]} scale={[0.9, 0.56, 1]}>
              <meshBasicMaterial map={screens[i]} toneMapped={false} />
            </mesh>
            <mesh geometry={g.box} material={m.trimDark} position={[0, -0.4, 0]} scale={[0.06, 0.2, 0.06]} />
          </group>
        ))}
        <mesh geometry={g.box} material={m.trimCream} position={[-0.9, 0.8, -2.3]} scale={[0.6, 0.02, 0.2]} />
        <group position={[0.2, 0.79, -2.7]}>
          <mesh geometry={g.cyl} material={m.iron} position={[0, 0.25, 0]} scale={[0.02, 0.5, 0.02]} />
          <mesh position={[0.05, 0.52, 0.05]} rotation={[0.6, 0, 0]} material={m.ironGreen}>
            <coneGeometry args={[0.1, 0.14, 12, 1, true]} />
          </mesh>
          <mesh geometry={g.sphere} material={m.bulb} position={[0.05, 0.48, 0.08]} scale={0.06} />
        </group>
        <mesh geometry={g.box} material={m.trimDark} position={[-0.9, 0.48, -1.75]} scale={[0.5, 0.06, 0.5]} />
        <mesh geometry={g.box} material={m.trimDark} position={[-0.9, 0.85, -1.52]} scale={[0.5, 0.7, 0.05]} />
        <mesh geometry={g.cyl} material={m.iron} position={[-0.9, 0.24, -1.75]} scale={[0.05, 0.46, 0.05]} />
      </group>
      {/* Merch rail: hoodies and totes from past projects */}
      <group position={[2.1, 0, -2.3]}>
        <mesh geometry={g.cyl} material={m.iron} position={[0, 1.75, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.03, 1.4, 0.03]} />
        {[-0.7, 0.7].map((px) => (
          <mesh key={px} geometry={g.cyl} material={m.iron} position={[px, 0.88, 0]} scale={[0.03, 1.76, 0.03]} />
        ))}
        {hoodies.map((c, i) => (
          <group key={c} position={[-0.48 + i * 0.32, 1.32, 0]} rotation={[0, 1.35, 0]}>
            <mesh geometry={g.box} scale={[0.5, 0.66, 0.12]} castShadow>
              <Toon color={c} />
            </mesh>
            <mesh geometry={g.box} position={[0, -0.18, 0.065]} scale={[0.26, 0.12, 0.01]}>
              <Toon color={c === "#f3e7cc" ? "#2c5a44" : "#f3e7cc"} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Cup shelf: packaging samples */}
      <group position={[0.8, 1.9, -3.25]}>
        <mesh geometry={g.box} material={m.woodLight} scale={[1.3, 0.04, 0.26]} />
        {["#f3ebdd", "#b3362b", "#f3ebdd", "#2c5a44", "#f2b66d"].map((c, i) => (
          <mesh key={i} position={[-0.5 + i * 0.25, 0.12, 0]}>
            <cylinderGeometry args={[0.07, 0.055, 0.2, 14]} />
            <Toon color={c} />
          </mesh>
        ))}
      </group>
      {/* Pinboard of sketches */}
      <mesh geometry={g.box} material={m.woodDark} position={[-1.3, 2.25, -3.3]} scale={[2.2, 1.0, 0.04]} />
      <Instances geometry={g.plane} limit={sketches.length}>
        <Toon />
        {sketches.map((c, i) => (
          <Instance key={i} position={[-2.05 + (i % 4) * 0.5, 2.48 - Math.floor(i / 4) * 0.48, -3.27]} rotation={[0, 0, ((i * 37) % 9) * 0.02 - 0.08]} scale={[0.36, 0.4, 1]} color={c} />
        ))}
      </Instances>
      {/* Plant */}
      <mesh geometry={g.cyl} material={m.trimCream} position={[-2.7, 0.25, -2.9]} scale={[0.4, 0.5, 0.4]} />
      <Instances geometry={g.sphere} material={m.leaf} limit={5}>
        {[
          [0, 0.85, 0, 0.6],
          [0.18, 1.15, 0.05, 0.45],
          [-0.16, 1.1, -0.04, 0.42],
          [0.05, 1.38, 0, 0.32],
        ].map(([px, py, pz, s], i) => (
          <Instance key={i} position={[-2.7 + px, py, -2.9 + pz]} scale={[s, s * 1.1, s]} />
        ))}
      </Instances>
      <pointLight position={[-1, 1.3, -2.2]} color="#7fb0ff" intensity={1.2} distance={3} decay={2} />
      <StudioCat />
    </Shop>
  );
}

/** Sidewalk cellar doors (a very New York detail), padlocked. Click = 00_ARCHIVE. */
export function CellarDoors() {
  const m = sharedMaterials();
  const g = sharedGeometry();
  const handlers = useHotspot("cellar", "/archive");
  const plate = useMemo(() => toon({ color: "#4a5058", emissive: "#f2b66d", emissiveIntensity: 0 }), []);
  const lock = useExplore((s) => s.nearby === "cellar");
  useHoverGlow("cellar", plate, 0, 0.22);
  return (
    <group position={[PROPS.cellar.x, 0, PROPS.cellar.z]}>
      <mesh geometry={g.box} material={m.iron} position={[0, 0.08, 0]} scale={[1.75, 0.16, 1.55]} receiveShadow />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.42, 0.18, 0]} rotation={[0, 0, -s * 0.05]}>
          <mesh geometry={g.box} material={plate} scale={[0.8, 0.04, 1.45]} castShadow receiveShadow {...handlers} />
          <Instances geometry={g.box} material={m.iron} limit={10}>
            {Array.from({ length: 9 }, (_, i) => (
              <Instance key={i} position={[0, 0.025, -0.62 + i * 0.155]} scale={[0.7, 0.01, 0.025]} />
            ))}
          </Instances>
        </group>
      ))}
      <mesh geometry={g.box} material={m.iron} position={[0, 0.24, 0.35]} scale={[0.18, 0.03, 0.06]} />
      <mesh geometry={g.box} material={m.brass} position={[0, lock ? 0.27 : 0.25, 0.42]} scale={[0.09, 0.03, 0.11]} />
      <mesh geometry={g.box} material={m.snow} position={[-0.95, 0.06, 0]} scale={[0.25, 0.12, 1.6]} />
      <mesh geometry={g.box} material={m.snow} position={[0, 0.06, -0.86]} scale={[1.9, 0.1, 0.2]} />
    </group>
  );
}
