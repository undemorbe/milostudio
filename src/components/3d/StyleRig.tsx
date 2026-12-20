"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { StyleId } from "@/data/styles";
import { useSceneState } from "@/lib/scene-store";
import { useQuality } from "./quality";
import { seeded } from "./rng";
import { radialTexture, signTexture } from "./textures";

/* -------------------------------------------------------------------------- */
/* Materials: each direction re-skins the same geometry                        */
/* -------------------------------------------------------------------------- */

const INK = { black: new THREE.Color("#141210"), red: new THREE.Color("#c8261e"), cream: new THREE.Color("#ede3cc") };

const variantCache = new WeakMap<THREE.Material, Partial<Record<StyleId, THREE.Material>>>();
const avgColorCache = new WeakMap<THREE.Texture, THREE.Color>();

let toonRamp: THREE.DataTexture | null = null;
function getToonRamp() {
  if (!toonRamp) {
    toonRamp = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    toonRamp.minFilter = toonRamp.magFilter = THREE.NearestFilter;
    toonRamp.needsUpdate = true;
  }
  return toonRamp;
}

/** Average colour of a canvas texture, so mapped surfaces (brick) can be classified into poster inks. */
function averageColor(tex: THREE.Texture): THREE.Color {
  const hit = avgColorCache.get(tex);
  if (hit) return hit;
  const out = new THREE.Color(1, 1, 1);
  const img = tex.image as CanvasImageSource | undefined;
  if (img) {
    const c = document.createElement("canvas");
    c.width = c.height = 4;
    const g = c.getContext("2d");
    if (g) {
      g.drawImage(img, 0, 0, 4, 4);
      const d = g.getImageData(0, 0, 4, 4).data;
      let r = 0,
        gg = 0,
        b = 0;
      for (let i = 0; i < d.length; i += 4) {
        r += d[i];
        gg += d[i + 1];
        b += d[i + 2];
      }
      out.setRGB(r / 16 / 255, gg / 16 / 255, b / 16 / 255, THREE.SRGBColorSpace);
    }
  }
  avgColorCache.set(tex, out);
  return out;
}

function posterInk(m: THREE.Material): THREE.Color {
  if (m instanceof THREE.MeshBasicMaterial) return INK.cream; // lit windows, bulbs, screens = paper showing through
  const base = (m as THREE.MeshStandardMaterial).color?.clone() ?? new THREE.Color(1, 1, 1);
  const map = (m as THREE.MeshStandardMaterial).map;
  if (map) base.multiply(averageColor(map));
  const srgb = base.clone().convertLinearToSRGB();
  const lum = 0.2126 * srgb.r + 0.7152 * srgb.g + 0.0722 * srgb.b;
  const warm = srgb.r - srgb.b;
  if (warm > 0.14 && lum > 0.12) return INK.red;
  if (lum < 0.38) return INK.black;
  return INK.cream;
}

function variantFor(m: THREE.Material, style: StyleId): THREE.Material {
  if (style === "cozy" || style === "cinematic" || style === "riso") return m;
  if (m instanceof THREE.ShaderMaterial || m instanceof THREE.SpriteMaterial || m instanceof THREE.PointsMaterial) return m;
  if (m.transparent && m.opacity < 0.5) return m; // glass, blush: keep subtle
  let entry = variantCache.get(m);
  if (!entry) {
    entry = {};
    variantCache.set(m, entry);
  }
  const hit = entry[style];
  if (hit) return hit;

  let v: THREE.Material;
  if (style === "constructivist") {
    v = new THREE.MeshBasicMaterial({ color: posterInk(m), side: m.side });
  } else {
    // diorama: three-step toon keeps hue and texture, loses gloss
    if (m instanceof THREE.MeshBasicMaterial) {
      v = m;
    } else {
      const s = m as THREE.MeshStandardMaterial;
      v = new THREE.MeshToonMaterial({
        color: s.color?.clone() ?? new THREE.Color(1, 1, 1),
        map: s.map ?? null,
        emissive: s.emissive?.clone() ?? new THREE.Color(0, 0, 0),
        emissiveMap: s.emissiveMap ?? null,
        emissiveIntensity: s.emissiveIntensity ?? 1,
        gradientMap: getToonRamp(),
        side: s.side,
      });
    }
  }
  entry[style] = v;
  return v;
}

/** Re-skins every mesh in the scene when the style changes; originals are kept on userData. */
export function useStyleMaterials(style: StyleId) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    // Run after children mount (and again shortly after, for lazily created meshes).
    const apply = () => {
      get().scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!(mesh.isMesh || (o as THREE.InstancedMesh).isInstancedMesh)) return;
        if (Array.isArray(mesh.material)) return;
        if (!mesh.userData.baseMaterial) mesh.userData.baseMaterial = mesh.material;
        mesh.material = variantFor(mesh.userData.baseMaterial as THREE.Material, style);
      });
    };
    apply();
    const t = setTimeout(apply, 400);
    return () => clearTimeout(t);
  }, [style, get]);
}

/* -------------------------------------------------------------------------- */
/* Environment: fog, background, tone mapping                                   */
/* -------------------------------------------------------------------------- */

const ENV: Record<StyleId, { fog: [string, number] | null; bg: string | null; tone: THREE.ToneMapping; exposure: number }> = {
  cozy: { fog: ["#1c2738", 0.036], bg: null, tone: THREE.ACESFilmicToneMapping, exposure: 1.05 },
  cinematic: { fog: ["#1a1d24", 0.052], bg: null, tone: THREE.AgXToneMapping, exposure: 1.35 },
  constructivist: { fog: null, bg: "#ede3cc", tone: THREE.NoToneMapping, exposure: 1 },
  riso: { fog: ["#e3e7ee", 0.018], bg: "#e3e7ee", tone: THREE.ACESFilmicToneMapping, exposure: 1.2 },
  diorama: { fog: null, bg: "#26314a", tone: THREE.ACESFilmicToneMapping, exposure: 1.1 },
};

export function StyleEnvironment({ style }: { style: StyleId }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { scene, gl } = get();
    const env = ENV[style];
    scene.fog = env.fog ? new THREE.FogExp2(env.fog[0], env.fog[1]) : null;
    scene.background = env.bg ? new THREE.Color(env.bg) : null;
    gl.toneMapping = env.tone;
    gl.toneMappingExposure = env.exposure;
  }, [style, get]);
  return null;
}

/* -------------------------------------------------------------------------- */
/* Light rigs                                                                  */
/* -------------------------------------------------------------------------- */

function Moon({ intensity, color, shadows }: { intensity: number; color: string; shadows: boolean }) {
  return (
    <directionalLight
      color={color}
      intensity={intensity}
      position={[-9, 14, 10]}
      castShadow={shadows}
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-12}
      shadow-camera-right={14}
      shadow-camera-top={10}
      shadow-camera-bottom={-6}
      shadow-camera-near={1}
      shadow-camera-far={40}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
    />
  );
}

export function StyleLights({ style }: { style: StyleId }) {
  const { tier } = useQuality();
  const high = tier === "high";
  switch (style) {
    case "cinematic":
      return (
        <>
          <hemisphereLight args={["#3b4a63", "#0a0c10", 0.16]} />
          <Moon intensity={0.4} color="#9fb6d8" shadows={high} />
          <directionalLight color="#7f9cc8" intensity={0.25} position={[6, 4, -6]} />
          <pointLight color="#ffb46b" intensity={2.2} distance={4} decay={1.8} position={[1.4, 2.0, 2.8]} />
        </>
      );
    case "riso":
      return (
        <>
          <hemisphereLight args={["#ffffff", "#8e9ab0", 1.25]} />
          <directionalLight color="#ffffff" intensity={1.1} position={[-6, 10, 12]} />
        </>
      );
    case "diorama":
      return (
        <>
          <hemisphereLight args={["#e9e3d8", "#2f3650", 0.55]} />
          {/* a warm desk lamp over the model */}
          <directionalLight
            color="#ffe0b5"
            intensity={1.7}
            position={[-8, 16, 14]}
            castShadow={high}
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-16}
            shadow-camera-right={18}
            shadow-camera-top={14}
            shadow-camera-bottom={-8}
            shadow-camera-far={50}
            shadow-bias={-0.0004}
            shadow-normalBias={0.03}
          />
          <directionalLight color="#9fb4e0" intensity={0.4} position={[10, 6, -4]} />
        </>
      );
    case "constructivist":
      return <ambientLight intensity={1} />;
    default:
      return (
        <>
          <hemisphereLight args={["#5d7598", "#141820", 0.42]} />
          <ambientLight color="#2a3446" intensity={0.12} />
          <Moon intensity={0.85} color="#b7cbe8" shadows={high} />
          <directionalLight color="#8fb1e0" intensity={0.55} position={[6, 4, -6]} />
          <pointLight color="#ffc58a" intensity={2.6} distance={4.5} decay={1.8} position={[1.2, 2.0, 2.6]} />
        </>
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Set pieces                                                                  */
/* -------------------------------------------------------------------------- */

/** Cinematic: visible light volumes under lamps and out of the shop window. */
function LightShafts() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, "rgba(255,200,140,0.0)");
    gr.addColorStop(0.15, "rgba(255,200,140,0.55)");
    gr.addColorStop(1, "rgba(255,200,140,0.0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }),
    [tex],
  );
  return (
    <group>
      {[-4.6, 11.6].map((x) => (
        <mesh key={x} material={mat} position={[x, 2.25, 2.75]}>
          <cylinderGeometry args={[0.25, 2.2, 4.4, 24, 1, true]} />
        </mesh>
      ))}
      <mesh material={mat} position={[-0.4, 1.1, 1.0]} rotation={[-1.25, 0, 0]}>
        <cylinderGeometry args={[2.6, 3.4, 2.4, 4, 1, true]} />
      </mesh>
    </group>
  );
}

/** Constructivism: red sun, black girders, a banner with the episode number. */
function PosterGeometry() {
  const banner = useMemo(
    () =>
      signTexture("poster-banner", {
        w: 1024,
        h: 320,
        bg: "#c8261e",
        fg: "#ede3cc",
        lines: [
          { text: "№ 01", size: 230, y: 175, weight: 900 },
        ],
      }),
    [],
  );
  return (
    <group>
      <mesh position={[9, 14, -24]}>
        <circleGeometry args={[9, 64]} />
        <meshBasicMaterial color="#c8261e" />
      </mesh>
      <mesh position={[-2, 15, -14]} rotation={[0, 0, 0.42]}>
        <boxGeometry args={[60, 1.4, 0.4]} />
        <meshBasicMaterial color="#141210" />
      </mesh>
      <mesh position={[4, 19, -16]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[60, 0.5, 0.4]} />
        <meshBasicMaterial color="#141210" />
      </mesh>
      <mesh position={[-9, 16.5, -10]} rotation={[0, 0.15, 0.2]}>
        <planeGeometry args={[11, 3.4]} />
        <meshBasicMaterial map={banner} />
      </mesh>
    </group>
  );
}

/** Riso / abstract: Bauhaus primitives drifting over the rooftops. */
function AbstractShapes() {
  const refs = useRef<(THREE.Object3D | null)[]>([]);
  const shapes = useMemo(
    () => [
      { pos: [5, 16, -18] as const, geo: <circleGeometry args={[5, 64]} />, color: "#ff5a36", spin: 0 },
      { pos: [-9, 15, -14] as const, geo: <circleGeometry args={[4, 64, 0, Math.PI]} />, color: "#1f3fbf", spin: 0.06 },
      { pos: [15, 19, -20] as const, geo: <circleGeometry args={[3.2, 3]} />, color: "#1f3fbf", spin: -0.08 },
      { pos: [-2, 21, -22] as const, geo: <ringGeometry args={[2.2, 3, 64]} />, color: "#ff5a36", spin: 0 },
      { pos: [-16, 19, -16] as const, geo: <planeGeometry args={[5, 5]} />, color: "#ff5a36", spin: 0.04 },
    ],
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((o, i) => {
      if (!o) return;
      o.position.y = shapes[i].pos[1] + Math.sin(t * 0.3 + i) * 0.4;
      o.rotation.z += shapes[i].spin * 0.01;
    });
  });
  return (
    <group>
      {shapes.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[s.pos[0], s.pos[1], s.pos[2]]}
        >
          {s.geo}
          <meshBasicMaterial color={s.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/** Diorama: the block sits on a wooden board in front of cut-paper skyline layers and a paper moon. */
function DioramaSet() {
  const layers = useMemo(() => {
    return [
      { z: -13, color: "#33405e", h: 16, seed: 3 },
      { z: -19, color: "#3d4a6b", h: 20, seed: 7 },
      { z: -26, color: "#4a5779", h: 24, seed: 11 },
    ].map((l) => {
      const r = seeded(l.seed);
      const shape = new THREE.Shape();
      shape.moveTo(-50, -2);
      let x = -50;
      while (x < 50) {
        const w = 3 + r() * 6;
        const h = l.h * (0.55 + r() * 0.45);
        shape.lineTo(x, h);
        if (r() > 0.75) {
          // water tower bump
          shape.lineTo(x + w * 0.3, h);
          shape.lineTo(x + w * 0.3, h + 2.2);
          shape.lineTo(x + w * 0.6, h + 3);
          shape.lineTo(x + w * 0.6, h);
        }
        shape.lineTo(x + w, h);
        x += w;
      }
      shape.lineTo(50, -2);
      shape.closePath();
      return { ...l, geo: new THREE.ShapeGeometry(shape) };
    });
  }, []);
  const moonGlow = useMemo(() => radialTexture("paper-moon-glow", "rgba(255,240,210,0.5)", "rgba(255,240,210,0)"), []);
  return (
    <group>
      {/* wooden board under the street, its cut edge visible at the front */}
      <mesh position={[1, -0.6, 1]} receiveShadow>
        <boxGeometry args={[56, 1.2, 24]} />
        <meshStandardMaterial color="#7a5232" roughness={0.8} />
      </mesh>
      <mesh position={[1, -1.22, 1]}>
        <boxGeometry args={[57, 0.06, 25]} />
        <meshStandardMaterial color="#3a2516" />
      </mesh>
      {layers.map((l) => (
        <mesh key={l.z} geometry={l.geo} position={[0, 0, l.z]}>
          <meshStandardMaterial color={l.color} roughness={1} />
        </mesh>
      ))}
      <mesh position={[-10, 22, -30]}>
        <circleGeometry args={[3, 48]} />
        <meshBasicMaterial color="#f4e8cc" toneMapped={false} />
      </mesh>
      <sprite position={[-10, 22, -30.1]} scale={[16, 16, 1]}>
        <spriteMaterial map={moonGlow} transparent depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
}

export function StyleSetPieces({ style }: { style: StyleId }) {
  if (style === "cinematic") return <LightShafts />;
  if (style === "constructivist") return <PosterGeometry />;
  if (style === "riso") return <AbstractShapes />;
  if (style === "diorama") return <DioramaSet />;
  return null;
}

export function useStyle() {
  return useSceneState((s) => s.style);
}
