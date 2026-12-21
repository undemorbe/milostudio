"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { WALK_SPEED } from "@/game/movement";
import { getInteractable, groundY } from "@/game/world";
import { getExplore, getExploreUi } from "@/lib/explore-store";
import { getSceneState, sceneActions, useSceneState, type HotspotId } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";
import { useQuality } from "./quality";
import { knitTextures, radialTexture } from "./textures";
import { toon } from "./toon";

/**
 * Milo as a painted diorama figurine (swap for a rigged GLB via siteConfig.models.milo).
 * Canon anchors: forest-green oversized knit sweater, cream ribbed beanie,
 * small cobalt tag (#3B82F6) on the crossbody bag. 19 years old: lanky, adult proportions,
 * a squared-off sculpted head with a painted face rather than stacked spheres.
 *
 * Rig (meters, feet at 0): hips 0.84, shoulders ~1.28, head base 1.46, beanie top ~1.86.
 */
const SKIN = "#e7b48e";
const HAIR = "#3b2a20";
const THIGH = 0.38;
const SHIN = 0.38;

/** Where the head turns when a hotspot is highlighted while browsing. */
const HOTSPOT_POS: Record<HotspotId, [number, number, number]> = {
  storefront: [0.6, 3.0, 0.4],
  studio: [7.6, 3.0, 0.4],
  cellar: [4.55, 0.2, 1.25],
};

function useMiloMaterials() {
  return useMemo(() => {
    const knit = knitTextures("#2c5a44", "sweater");
    const wool = knitTextures("#f3e7cc", "beanie");
    const tex = (src: THREE.Texture, rx: number, ry: number) => {
      const t = src.clone();
      t.repeat.set(rx, ry);
      t.needsUpdate = true;
      return t;
    };
    return {
      sweater: toon({ map: tex(knit.map, 5, 4), bumpMap: tex(knit.bump, 5, 4), bumpScale: 2 }),
      sleeve: toon({ map: tex(knit.map, 2, 3), bumpMap: tex(knit.bump, 2, 3), bumpScale: 2 }),
      rib: toon({ map: tex(knit.map, 20, 0.6), bumpMap: tex(knit.bump, 20, 0.6), bumpScale: 3 }),
      beanie: toon({ map: tex(wool.map, 10, 2), bumpMap: tex(wool.bump, 10, 2), bumpScale: 2 }),
      beanieCuff: toon({ map: tex(wool.map, 22, 0.8), bumpMap: tex(wool.bump, 22, 0.8), bumpScale: 3 }),
      skin: toon({ color: SKIN }),
      skinShade: toon({ color: "#d99c78" }),
      hair: toon({ color: HAIR }),
      pants: toon({ color: "#3a3f52" }),
      pantsCuff: toon({ color: "#4a5068" }),
      shoe: toon({ color: "#efe8db" }),
      sole: toon({ color: "#c8955c" }),
      lace: toon({ color: "#b9b2a4" }),
      bag: toon({ color: "#6b4c33" }),
      strap: toon({ color: "#4d3523" }),
      phones: toon({ color: "#24262b" }),
      tag: toon({ color: "#3b82f6", emissive: "#3b82f6", emissiveIntensity: 0.35 }),
      ink: new THREE.MeshBasicMaterial({ color: "#241a14" }),
      blush: new THREE.MeshBasicMaterial({ color: "#e88a7a", transparent: true, opacity: 0.35, depthWrite: false }),
    };
  }, []);
}

/** The cobalt tag: rounded rectangle with a clipped top and a punched hole. */
function tagGeometry() {
  const w = 0.055;
  const h = 0.085;
  const r = 0.01;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - 0.017);
  s.lineTo(0, h / 2);
  s.lineTo(-w / 2, h / 2 - 0.017);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const hole = new THREE.Path();
  hole.absarc(0, h / 2 - 0.018, 0.007, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2 });
  geo.translate(0, -h / 2 + 0.018, 0);
  return geo;
}

/** Slouchy beanie crown: a lathe profile that leans back over the cuff. */
function beanieGeometry() {
  const pts = [
    [0.162, 0],
    [0.166, 0.05],
    [0.16, 0.11],
    [0.145, 0.165],
    [0.115, 0.21],
    [0.07, 0.24],
    [0.0, 0.25],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 28);
}

/** Joints are found by name once the rig has mounted (keeps refs out of child props). */
type Rig = Record<"hipL" | "kneeL" | "ankleL" | "hipR" | "kneeR" | "ankleR" | "shoulderL" | "elbowL" | "shoulderR" | "elbowR", THREE.Object3D | undefined>;
const JOINTS = ["hipL", "kneeL", "ankleL", "hipR", "kneeR", "ankleR", "shoulderL", "elbowL", "shoulderR", "elbowR"] as const;
function collectRig(root: THREE.Object3D): Rig {
  return Object.fromEntries(JOINTS.map((j) => [j, root.getObjectByName(j)])) as Rig;
}

function Leg({ side, mats }: { side: 1 | -1; mats: ReturnType<typeof useMiloMaterials> }) {
  const n = side === 1 ? "L" : "R";
  return (
    <group
      position={[side * 0.1, 0.84, 0]}
      name={`hip${n}`}
    >
      <mesh material={mats.pants} position={[0, -THIGH / 2, 0]} castShadow>
        <capsuleGeometry args={[0.088, THIGH - 0.12, 4, 10]} />
      </mesh>
      <group
        position={[0, -THIGH, 0]}
        name={`knee${n}`}
      >
        <mesh material={mats.pants} position={[0, -SHIN / 2 + 0.02, 0]} castShadow>
          <capsuleGeometry args={[0.082, SHIN - 0.14, 4, 10]} />
        </mesh>
        <mesh material={mats.pantsCuff} position={[0, -SHIN + 0.07, 0]}>
          <cylinderGeometry args={[0.088, 0.09, 0.05, 14]} />
        </mesh>
        <group
          position={[0, -SHIN, 0]}
          name={`ankle${n}`}
        >
          {/* chunky sneaker: upper, gum sole, laces */}
          <RoundedBox args={[0.13, 0.09, 0.27]} radius={0.04} smoothness={3} material={mats.shoe} position={[0, 0.0, 0.045]} castShadow />
          <mesh material={mats.sole} position={[0, -0.045, 0.045]}>
            <boxGeometry args={[0.135, 0.03, 0.275]} />
          </mesh>
          <mesh material={mats.lace} position={[0, 0.047, 0.08]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[0.06, 0.008, 0.1]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}


function Arm({ side, mats }: { side: 1 | -1; mats: ReturnType<typeof useMiloMaterials> }) {
  const n = side === 1 ? "R" : "L";
  return (
    <group
      position={[side * 0.255, 0.44, 0]}
      name={`shoulder${n}`}
    >
      <mesh material={mats.sleeve} scale={[1, 0.9, 1]}>
        <sphereGeometry args={[0.09, 14, 10]} />
      </mesh>
      <mesh material={mats.sleeve} position={[0, -0.15, 0]} castShadow>
        <capsuleGeometry args={[0.078, 0.2, 4, 10]} />
      </mesh>
      <group
        position={[0, -0.3, 0]}
        name={`elbow${n}`}
      >
        <mesh material={mats.sleeve} position={[0, -0.12, 0]} castShadow>
          <capsuleGeometry args={[0.072, 0.17, 4, 10]} />
        </mesh>
        <mesh material={mats.rib} position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.068, 0.072, 0.07, 14]} />
        </mesh>
        <RoundedBox args={[0.075, 0.1, 0.06]} radius={0.028} smoothness={3} material={mats.skin} position={[0, -0.33, 0.005]} />
      </group>
    </group>
  );
}

export function MiloCharacter() {
  const { reducedMotion, tier } = useQuality();
  const mats = useMiloMaterials();
  const tagGeo = useMemo(() => tagGeometry(), []);
  const crownGeo = useMemo(() => beanieGeometry(), []);
  const shadowTex = useMemo(() => radialTexture("blob-shadow", "rgba(0,0,0,0.55)", "rgba(0,0,0,0)"), []);

  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const tag = useRef<THREE.Group>(null);
  const rig = useRef<Rig | null>(null);

  const waveNonce = useSceneState((s) => s.waveNonce);
  const anim = useRef({ t: 0, phase: 0, waveStart: -10, nextBlink: 2.5, yaw: 0, pitch: 0, y: groundY(1), stride: 0, lastStepSign: 0 });

  // Greeting wave shortly after the scene appears, and whenever asked.
  useEffect(() => {
    anim.current.waveStart = anim.current.t + (waveNonce === 0 ? 1.4 : 0);
  }, [waveNonce]);

  useFrame((_, dtRaw) => {
    const a = anim.current;
    const dt = Math.min(dtRaw, 0.1);
    a.t += dt;
    const t = a.t;
    const calm = reducedMotion ? 0.3 : 1;
    const p = getExplore().player;
    const ui = getExploreUi();
    const scene = getSceneState();

    // Place the figure; the curb is a real step, eased so he hops down rather than teleporting.
    a.y += (groundY(p.z) - a.y) * Math.min(1, dt * 14);
    if (root.current) {
      root.current.position.set(p.x, a.y, p.z);
      root.current.rotation.y = p.heading;
    }

    // Gait: one cycle per ~1.5 m. Stride amount follows speed, so starts and stops blend.
    const strideTarget = Math.min(1.4, p.speed / WALK_SPEED);
    a.stride += (strideTarget - a.stride) * Math.min(1, dt * 10);
    const s = a.stride;
    a.phase += dt * p.speed * 4.2;
    const sin = Math.sin(a.phase);
    const cos = Math.cos(a.phase);

    const swing = 0.55 * s;
    if (!rig.current && root.current) rig.current = collectRig(root.current);
    const j = rig.current;
    for (const [side, dirSign] of [["L", 1], ["R", -1]] as const) {
      const thigh = -sin * swing * dirSign;
      const knee = Math.max(0, cos * dirSign) * 0.95 * s + 0.04;
      j?.[`hip${side}`]?.rotation.set(thigh, 0, 0);
      j?.[`knee${side}`]?.rotation.set(knee, 0, 0);
      j?.[`ankle${side}`]?.rotation.set(-(thigh + knee) * 0.8, 0, 0);
    }

    // Footsteps on each contact, only while actually walking.
    const stepSign = Math.sign(sin);
    if (stepSign !== a.lastStepSign && p.speed > 0.4) playSfx("step");
    a.lastStepSign = stepSign;

    if (body.current) {
      body.current.position.y = -Math.abs(sin) * 0.035 * s + Math.sin(t * 1.5) * 0.004 * calm * (1 - Math.min(1, s));
      body.current.rotation.z = Math.sin(t * 0.45) * 0.01 * calm * (1 - Math.min(1, s));
    }
    if (torso.current) {
      torso.current.rotation.x = 0.07 * s;
      torso.current.rotation.y = sin * 0.1 * s;
      const b = Math.sin(t * 1.5) * 0.008 * calm;
      torso.current.scale.set(1 + b * 0.5, 1 + b, 1 + b * 0.8);
    }

    // Wave: raise the right arm, swing the forearm, settle back. Walking cancels it.
    const w = (t - a.waveStart) / 2.3;
    const waving = w >= 0 && w <= 1 && s < 0.3;
    const lift = waving ? Math.sin(Math.min(1, w * 3.2) * Math.PI * 0.5) * (w > 0.78 ? Math.max(0, (1 - w) / 0.22) : 1) : 0;
    const armSwing = sin * 0.5 * s;
    const sL = j?.shoulderL;
    const eL = j?.elbowL;
    const sR = j?.shoulderR;
    const eR = j?.elbowR;
    if (sL && eL) {
      sL.rotation.set(-armSwing, 0, -0.12 - Math.sin(t * 1.5) * 0.01);
      eL.rotation.set(-0.2 - 0.25 * s, 0, 0);
    }
    if (sR && eR) {
      sR.rotation.set(THREE.MathUtils.lerp(armSwing, -0.25, lift), 0, THREE.MathUtils.lerp(0.12, 2.6, lift));
      eR.rotation.set(THREE.MathUtils.lerp(-0.2 - 0.25 * s, 0, lift), 0, lift * (0.5 + Math.sin(t * 9) * 0.4 * (reducedMotion ? 0.2 : 1)));
    }

    // Head: toward whatever is near (walking) or highlighted (browsing), else the pointer.
    let yaw = 0;
    let pitch = 0;
    const focus = ui.active ? (ui.nearby ? getInteractable(ui.nearby) : null) : null;
    const target: [number, number, number] | null = focus ? [focus.x, 1.2, focus.z - 0.4] : scene.hovered ? HOTSPOT_POS[scene.hovered] : null;
    if (target) {
      const dx = target[0] - p.x;
      const dz = target[2] - p.z;
      yaw = THREE.MathUtils.clamp(Math.atan2(Math.sin(Math.atan2(dx, dz) - p.heading), Math.cos(Math.atan2(dx, dz) - p.heading)), -1.1, 1.1);
      pitch = THREE.MathUtils.clamp(Math.atan2(target[1] - 1.6, Math.hypot(dx, dz)), -0.5, 0.45);
    } else if (!ui.active) {
      yaw = scene.pointer.x * 0.45;
      pitch = scene.pointer.y * 0.12;
    }
    if (reducedMotion) {
      yaw *= 0.4;
      pitch *= 0.4;
    }
    a.yaw += (yaw - a.yaw) * Math.min(1, dt * 3.5);
    a.pitch += (pitch - a.pitch) * Math.min(1, dt * 3.5);
    if (head.current) {
      head.current.rotation.y = a.yaw;
      head.current.rotation.x = -a.pitch + Math.sin(t * 0.7) * 0.012 * calm - 0.05 * s;
      head.current.rotation.z = Math.sin(t * 0.5) * 0.025 * calm * (1 - Math.min(1, s)) - a.yaw * 0.08;
    }

    // Blink
    if (eyes.current && t > a.nextBlink) {
      const bp = (t - a.nextBlink) / 0.16;
      eyes.current.scale.y = bp < 1 ? Math.max(0.08, Math.abs(1 - bp * 2)) : 1;
      if (bp >= 1) a.nextBlink = t + 2.4 + ((t * 7.31) % 1) * 3.4;
    }

    // The cobalt tag swings with each step.
    if (tag.current) tag.current.rotation.z = Math.sin(t * 1.9) * 0.14 * calm + sin * 0.35 * s + (waving ? Math.sin(t * 9) * 0.1 : 0);
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    playSfx("chime");
    sceneActions.wave();
  };
  const cast = tier === "high";

  return (
    <group
      ref={root}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {/* Soft contact shadow (also on low tier, where real shadows are off) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.02]}>
        <planeGeometry args={[0.75, 0.6]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={cast ? 0.5 : 0.8} />
      </mesh>

      <group ref={body}>
        <Leg side={1} mats={mats} />
        <Leg side={-1} mats={mats} />

        <group ref={torso} position={[0, 0.84, 0]}>
          {/* Oversized boxy sweater with a ribbed hem and crew collar */}
          <RoundedBox args={[0.56, 0.6, 0.34]} radius={0.12} smoothness={4} material={mats.sweater} position={[0, 0.27, 0]} castShadow />
          <RoundedBox args={[0.54, 0.09, 0.33]} radius={0.04} smoothness={3} material={mats.rib} position={[0, -0.01, 0]} />
          <mesh material={mats.rib} position={[0, 0.57, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.095, 0.035, 8, 20]} />
          </mesh>
          {/* Headphones resting round the neck */}
          <group position={[0, 0.58, 0.02]} rotation={[0.35, 0, 0]}>
            <mesh material={mats.phones} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.135, 0.016, 6, 24, Math.PI]} />
            </mesh>
            {[-1, 1].map((sd) => (
              <mesh key={sd} material={mats.phones} position={[sd * 0.135, 0, 0.0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.05, 0.05, 0.035, 16]} />
              </mesh>
            ))}
          </group>

          {/* Crossbody strap (front and back) and the bag on his left hip */}
          <mesh material={mats.strap} position={[-0.02, 0.29, 0.172]} rotation={[0, 0, -0.78]}>
            <boxGeometry args={[0.045, 0.74, 0.012]} />
          </mesh>
          <mesh material={mats.strap} position={[-0.02, 0.29, -0.172]} rotation={[0, 0, -0.78]}>
            <boxGeometry args={[0.045, 0.74, 0.012]} />
          </mesh>
          <group position={[-0.3, 0.02, 0.07]} rotation={[0, 0.35, 0.05]}>
            <RoundedBox args={[0.3, 0.22, 0.1]} radius={0.03} smoothness={3} material={mats.bag} castShadow />
            <RoundedBox args={[0.31, 0.12, 0.105]} radius={0.025} smoothness={3} material={mats.strap} position={[0, 0.06, 0.004]} />
            <mesh material={mats.phones} position={[0.08, 0.1, 0.058]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.012, 0.003, 6, 12]} />
            </mesh>
            <group ref={tag} position={[0.08, 0.098, 0.062]}>
              <mesh geometry={tagGeo} material={mats.tag} position={[0, 0, 0]} />
            </group>
          </group>

          <Arm side={-1} mats={mats} />
          <Arm side={1} mats={mats} />

          {/* Neck + head */}
          <mesh material={mats.skinShade} position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.055, 0.06, 0.08, 12]} />
          </mesh>
          <group ref={head} position={[0, 0.62, 0]}>
            <RoundedBox args={[0.3, 0.33, 0.29]} radius={0.12} smoothness={5} material={mats.skin} position={[0, 0.16, 0]} castShadow />
            {/* ears */}
            {[-1, 1].map((sd) => (
              <RoundedBox key={sd} args={[0.035, 0.075, 0.055]} radius={0.015} smoothness={2} material={mats.skinShade} position={[sd * 0.152, 0.14, -0.01]} />
            ))}
            {/* painted face */}
            <group ref={eyes} position={[0, 0.16, 0.143]}>
              {[-1, 1].map((sd) => (
                <mesh key={sd} material={mats.ink} position={[sd * 0.062, 0, 0]}>
                  <capsuleGeometry args={[0.017, 0.022, 4, 8]} />
                </mesh>
              ))}
            </group>
            {[-1, 1].map((sd) => (
              <mesh key={sd} material={mats.hair} position={[sd * 0.064, 0.222, 0.142]} rotation={[0, 0, sd * 0.12]}>
                <boxGeometry args={[0.064, 0.016, 0.012]} />
              </mesh>
            ))}
            <mesh material={mats.skinShade} position={[0, 0.12, 0.152]} scale={[0.042, 0.055, 0.045]}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
            <mesh material={mats.ink} position={[0, 0.072, 0.145]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.03, 0.006, 6, 14, Math.PI]} />
            </mesh>
            {[-1, 1].map((sd) => (
              <mesh key={sd} material={mats.blush} position={[sd * 0.098, 0.1, 0.147]}>
                <circleGeometry args={[0.028, 16]} />
              </mesh>
            ))}
            {/* hair: back, sideburns and a fringe flick escaping the cuff */}
            <RoundedBox args={[0.3, 0.14, 0.12]} radius={0.05} smoothness={3} material={mats.hair} position={[0, 0.2, -0.105]} />
            {[-1, 1].map((sd) => (
              <RoundedBox key={sd} args={[0.03, 0.09, 0.07]} radius={0.012} smoothness={2} material={mats.hair} position={[sd * 0.148, 0.22, 0.03]} />
            ))}
            {[
              [-0.07, 0.29, 0.135, 0.5],
              [-0.03, 0.285, 0.14, 0.2],
              [0.02, 0.29, 0.138, -0.15],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} material={mats.hair} position={[x, y, z]} rotation={[0.3, 0, r]}>
                <capsuleGeometry args={[0.018, 0.04, 3, 6]} />
              </mesh>
            ))}
            {/* beanie: ribbed cuff + slouchy crown leaning back */}
            <mesh material={mats.beanieCuff} position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.168, 0.166, 0.095, 28]} />
            </mesh>
            <mesh geometry={crownGeo} material={mats.beanie} position={[0, 0.335, -0.02]} rotation={[-0.32, 0, 0]} scale={[1.02, 0.62, 1.02]} castShadow />
            <mesh material={mats.beanie} position={[0, 0.455, -0.1]} rotation={[-0.9, 0, 0]} scale={[0.11, 0.05, 0.09]}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
