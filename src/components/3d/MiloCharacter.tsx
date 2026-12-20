"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getSceneState, sceneActions, useSceneState, type HotspotId } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";
import { useQuality } from "./quality";
import { knitTextures, radialTexture } from "./textures";

/**
 * Milo, procedural stand-in (swap for a rigged GLB via siteConfig.models.milo).
 * Canon anchors: forest-green oversized knit sweater, cream ribbed beanie,
 * small cobalt tag (#3B82F6) on the crossbody bag. 19 years old: youthful, not a toddler
 * (head ~1:4.4 of height, adult limbs).
 */
const SKIN = "#e8b893";
const HAIR = "#3b2a20";

/** Where Milo glances when a hotspot is highlighted (yaw, pitch), from his spot on the sidewalk. */
const LOOK_AT: Record<HotspotId, [number, number]> = {
  storefront: [-0.75, 0.12],
  studio: [0.85, 0.05],
  cellar: [0.6, -0.35],
};

function useMiloMaterials() {
  return useMemo(() => {
    const sweaterTex = knitTextures("#2c5a44", "sweater");
    const beanieTex = knitTextures("#f6eacf", "beanie");
    const sweaterMap = sweaterTex.map.clone();
    const sweaterBump = sweaterTex.bump.clone();
    for (const t of [sweaterMap, sweaterBump]) {
      t.repeat.set(7, 4);
      t.needsUpdate = true;
    }
    const sleeveMap = sweaterTex.map.clone();
    const sleeveBump = sweaterTex.bump.clone();
    for (const t of [sleeveMap, sleeveBump]) {
      t.repeat.set(3, 3);
      t.needsUpdate = true;
    }
    const ribMap = sweaterTex.map.clone();
    const ribBump = sweaterTex.bump.clone();
    for (const t of [ribMap, ribBump]) {
      t.repeat.set(26, 0.6);
      t.needsUpdate = true;
    }
    const beanieMap = beanieTex.map.clone();
    const beanieBump = beanieTex.bump.clone();
    for (const t of [beanieMap, beanieBump]) {
      t.repeat.set(14, 2.5);
      t.needsUpdate = true;
    }
    const cuffMap = beanieTex.map.clone();
    const cuffBump = beanieTex.bump.clone();
    for (const t of [cuffMap, cuffBump]) {
      t.repeat.set(34, 0.5);
      t.needsUpdate = true;
    }
    const knit = (map: THREE.Texture, bump: THREE.Texture, sheen: string) =>
      new THREE.MeshPhysicalMaterial({
        map,
        bumpMap: bump,
        bumpScale: 2.2,
        roughness: 0.92,
        sheen: 1,
        sheenColor: new THREE.Color(sheen),
        sheenRoughness: 0.55,
      });
    return {
      sweater: knit(sweaterMap, sweaterBump, "#7fb89a"),
      sleeve: knit(sleeveMap, sleeveBump, "#7fb89a"),
      rib: knit(ribMap, ribBump, "#7fb89a"),
      beanie: knit(beanieMap, beanieBump, "#fff3dc"),
      beanieCuff: knit(cuffMap, cuffBump, "#fff3dc"),
      skin: new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.58 }),
      skinShade: new THREE.MeshStandardMaterial({ color: "#d9a07f", roughness: 0.6 }),
      cheek: new THREE.MeshBasicMaterial({ color: "#e98f7c", transparent: true, opacity: 0.28, depthWrite: false }),
      hair: new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.75 }),
      eye: new THREE.MeshStandardMaterial({ color: "#1d140f", roughness: 0.15, metalness: 0.1 }),
      eyeLight: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
      mouth: new THREE.MeshStandardMaterial({ color: "#8c4a3d", roughness: 0.6 }),
      denim: new THREE.MeshStandardMaterial({ color: "#2b3950", roughness: 0.85 }),
      boot: new THREE.MeshStandardMaterial({ color: "#4a3122", roughness: 0.55 }),
      sole: new THREE.MeshStandardMaterial({ color: "#1c1714", roughness: 0.8 }),
      bag: new THREE.MeshStandardMaterial({ color: "#6b5a40", roughness: 0.8 }),
      strap: new THREE.MeshStandardMaterial({ color: "#3a372c", roughness: 0.85 }),
      metal: new THREE.MeshStandardMaterial({ color: "#9a9aa0", roughness: 0.3, metalness: 0.9 }),
      tag: new THREE.MeshStandardMaterial({ color: "#3b82f6", roughness: 0.35, emissive: "#3b82f6", emissiveIntensity: 0.28 }),
    };
  }, []);
}

function sweaterGeometry() {
  const pts = [
    [0.0, 0.69],
    [0.25, 0.69],
    [0.272, 0.73],
    [0.288, 0.82],
    [0.294, 0.94],
    [0.29, 1.04],
    [0.275, 1.12],
    [0.245, 1.18],
    [0.185, 1.225],
    [0.1, 1.25],
    [0.0, 1.255],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.scale(1, 1, 0.74);
  return geo;
}

function tagGeometry() {
  const w = 0.05;
  const h = 0.078;
  const r = 0.01;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - 0.016);
  s.lineTo(0, h / 2);
  s.lineTo(-w / 2, h / 2 - 0.016);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const hole = new THREE.Path();
  hole.absarc(0, h / 2 - 0.017, 0.0065, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2 });
  geo.translate(0, -h / 2 + 0.017, 0);
  return geo;
}

export function MiloCharacter({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const mats = useMiloMaterials();
  const { reducedMotion, tier } = useQuality();
  const geo = useMemo(
    () => ({
      sweater: sweaterGeometry(),
      tag: tagGeometry(),
      head: new THREE.SphereGeometry(0.205, 40, 28),
      beanieTop: new THREE.SphereGeometry(0.226, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.56),
      beanieCuff: new THREE.LatheGeometry(
        [
          [0.222, -0.055],
          [0.236, -0.045],
          [0.244, -0.02],
          [0.245, 0.0],
          [0.244, 0.02],
          [0.236, 0.045],
          [0.224, 0.055],
        ].map(([r, y]) => new THREE.Vector2(r, y)),
        48,
      ),
      hairCap: new THREE.SphereGeometry(0.212, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.4),
      ball: new THREE.SphereGeometry(1, 20, 14),
      sleeve: new THREE.CapsuleGeometry(0.088, 0.2, 8, 16),
      forearm: new THREE.CapsuleGeometry(0.094, 0.16, 8, 16),
      cuff: new THREE.CylinderGeometry(0.08, 0.086, 0.07, 20, 1, true),
      leg: new THREE.CapsuleGeometry(0.083, 0.5, 8, 16),
      hem: new THREE.CylinderGeometry(0.262, 0.258, 0.075, 40, 1, true),
      collar: new THREE.TorusGeometry(0.098, 0.026, 10, 32),
      neck: new THREE.CylinderGeometry(0.055, 0.06, 0.1, 16),
      mouth: new THREE.TorusGeometry(0.022, 0.0055, 8, 20, Math.PI * 0.75),
      brow: new THREE.CapsuleGeometry(0.008, 0.042, 4, 8),
      strap: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.19, 1.21, 0.02),
          new THREE.Vector3(0.13, 1.17, 0.17),
          new THREE.Vector3(0.0, 1.03, 0.222),
          new THREE.Vector3(-0.14, 0.88, 0.222),
          new THREE.Vector3(-0.25, 0.8, 0.16),
        ]),
        24,
        0.013,
        6,
      ),
    }),
    [],
  );

  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const rShoulder = useRef<THREE.Group>(null);
  const rElbow = useRef<THREE.Group>(null);
  const lShoulder = useRef<THREE.Group>(null);
  const tag = useRef<THREE.Group>(null);

  const waveNonce = useSceneState((s) => s.waveNonce);
  const waveStart = useRef(-10);
  const clock = useRef(0);
  const nextBlink = useRef(2.5);
  const look = useRef(new THREE.Vector2());

  // Greeting wave shortly after the scene appears, and whenever asked.
  useEffect(() => {
    waveStart.current = clock.current + (waveNonce === 0 ? 1.4 : 0);
  }, [waveNonce]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    clock.current += dt;
    const t = clock.current;
    const calm = reducedMotion ? 0.25 : 1;
    const s = getSceneState();

    // Breathing + tiny weight shift
    if (torso.current) {
      const b = Math.sin(t * 1.5) * 0.009 * calm;
      torso.current.scale.set(1 + b * 0.5, 1 + b, 1 + b * 0.8);
    }
    if (root.current) root.current.rotation.z = Math.sin(t * 0.45) * 0.008 * calm;

    // Head: toward highlighted hotspot, else gently toward the pointer
    let yaw = s.pointer.x * 0.45;
    let pitch = s.pointer.y * 0.12;
    if (s.hovered) [yaw, pitch] = LOOK_AT[s.hovered];
    if (reducedMotion) {
      yaw *= 0.4;
      pitch *= 0.4;
    }
    look.current.x += (yaw - look.current.x) * Math.min(1, dt * 3.2);
    look.current.y += (pitch - look.current.y) * Math.min(1, dt * 3.2);
    if (head.current) {
      head.current.rotation.y = look.current.x;
      head.current.rotation.x = -look.current.y + Math.sin(t * 0.7) * 0.012 * calm;
      head.current.rotation.z = Math.sin(t * 0.5) * 0.025 * calm + look.current.x * -0.08;
    }

    // Blink
    if (eyes.current) {
      if (t > nextBlink.current) {
        const p = (t - nextBlink.current) / 0.16;
        eyes.current.scale.y = p < 1 ? Math.max(0.08, Math.abs(1 - p * 2)) : 1;
        if (p >= 1) nextBlink.current = t + 2.6 + Math.random() * 3.2;
      }
    }

    // Wave: raise right arm, swing forearm, settle back
    const w = (t - waveStart.current) / 2.3;
    const active = w >= 0 && w <= 1;
    const lift = active ? Math.sin(Math.min(1, w * 3.2) * Math.PI * 0.5) * (w > 0.78 ? Math.max(0, (1 - w) / 0.22) : 1) : 0;
    if (rShoulder.current && rElbow.current) {
      rShoulder.current.rotation.z = THREE.MathUtils.lerp(0.1, 2.55, lift);
      rShoulder.current.rotation.x = THREE.MathUtils.lerp(-0.06, -0.25, lift);
      rElbow.current.rotation.z = lift * (0.5 + Math.sin(t * 9) * 0.38 * (reducedMotion ? 0.2 : 1));
    }
    if (lShoulder.current) lShoulder.current.rotation.z = -0.1 - Math.sin(t * 1.5) * 0.01;

    // The cobalt tag swings a little
    if (tag.current) tag.current.rotation.z = Math.sin(t * 1.9) * 0.14 * calm + (active ? Math.sin(t * 9) * 0.1 : 0);
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    playSfx("chime");
    sceneActions.wave();
  };

  const shadowTex = useMemo(() => radialTexture("blob-shadow", "rgba(0,0,0,0.6)", "rgba(0,0,0,0)"), []);
  const cast = tier === "high";

  return (
    <group
      ref={root}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {/* Soft contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[0.95, 0.75]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* Legs + boots */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.1, 0, 0]}>
          <mesh geometry={geo.leg} material={mats.denim} position={[0, 0.42, 0]} castShadow={cast} />
          <RoundedBox args={[0.14, 0.12, 0.27]} radius={0.04} position={[sd * 0.005, 0.07, 0.035]} material={mats.boot} castShadow={cast} />
          <mesh geometry={geo.ball} material={mats.sole} position={[0, 0.012, 0.035]} scale={[0.075, 0.012, 0.14]} />
        </group>
      ))}

      <group ref={torso}>
        {/* Oversized sweater */}
        <mesh geometry={geo.sweater} material={mats.sweater} castShadow={cast} />
        <mesh geometry={geo.hem} material={mats.rib} position={[0, 0.705, 0]} scale={[1, 1, 0.74]} />
        <mesh geometry={geo.collar} material={mats.rib} position={[0, 1.255, 0.005]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.78, 1]} />

        {/* Crossbody bag with the cobalt tag */}
        <mesh geometry={geo.strap} material={mats.strap} />
        <group position={[-0.27, 0.75, 0.13]} rotation={[0, -0.35, 0.06]}>
          <RoundedBox args={[0.25, 0.18, 0.08]} radius={0.022} material={mats.bag} castShadow={cast} />
          <RoundedBox args={[0.255, 0.1, 0.02]} radius={0.008} position={[0, 0.045, 0.04]} material={mats.bag} />
          <mesh geometry={geo.ball} material={mats.metal} position={[0, 0.01, 0.052]} scale={[0.012, 0.012, 0.006]} />
          <group position={[0.095, 0.085, 0.045]}>
            <mesh material={mats.metal} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.009, 0.002, 6, 14]} />
            </mesh>
            <group ref={tag} position={[0, -0.008, 0.002]}>
              <mesh geometry={geo.tag} material={mats.tag} />
            </group>
          </group>
        </group>

        {/* Arms: shoulder -> elbow -> sleeve-covered hands ("sweater paws") */}
        <group ref={rShoulder} position={[-0.255, 1.15, 0]} rotation={[-0.06, 0, 0.1]}>
          <mesh geometry={geo.sleeve} material={mats.sleeve} position={[0, -0.17, 0]} castShadow={cast} />
          <group ref={rElbow} position={[0, -0.32, 0]}>
            <mesh geometry={geo.forearm} material={mats.sleeve} position={[0, -0.12, 0]} castShadow={cast} />
            <mesh geometry={geo.cuff} material={mats.rib} position={[0, -0.27, 0]} />
            <mesh geometry={geo.ball} material={mats.skin} position={[0, -0.32, 0.005]} scale={[0.048, 0.055, 0.04]} />
          </group>
        </group>
        <group ref={lShoulder} position={[0.255, 1.15, 0]} rotation={[-0.06, 0, -0.1]}>
          <mesh geometry={geo.sleeve} material={mats.sleeve} position={[0, -0.17, 0]} castShadow={cast} />
          <group position={[0, -0.32, 0]} rotation={[0, 0, 0.05]}>
            <mesh geometry={geo.forearm} material={mats.sleeve} position={[0, -0.12, 0]} castShadow={cast} />
            <mesh geometry={geo.cuff} material={mats.rib} position={[0, -0.27, 0]} />
            <mesh geometry={geo.ball} material={mats.skin} position={[0, -0.32, 0.005]} scale={[0.048, 0.055, 0.04]} />
          </group>
        </group>

        <mesh geometry={geo.neck} material={mats.skinShade} position={[0, 1.27, 0]} scale={[1, 0.7, 1]} />

        {/* Head */}
        <group ref={head} position={[0, 1.272, 0]}>
          <mesh geometry={geo.head} material={mats.skin} position={[0, 0.2, 0]} scale={[0.96, 1.0, 0.94]} castShadow={cast} />
          {[-1, 1].map((sd) => (
            <mesh key={sd} geometry={geo.ball} material={mats.skin} position={[sd * 0.196, 0.17, -0.01]} scale={[0.022, 0.042, 0.032]} />
          ))}
          {/* Eyes */}
          <group ref={eyes} position={[0, 0.172, 0]}>
            {[-1, 1].map((sd) => (
              <group key={sd} position={[sd * 0.068, 0, 0.172]}>
                <mesh geometry={geo.ball} material={mats.eye} scale={[0.026, 0.033, 0.016]} />
                <mesh geometry={geo.ball} material={mats.eyeLight} position={[0.008, 0.011, 0.013]} scale={0.0068} />
                <mesh geometry={geo.ball} material={mats.eyeLight} position={[-0.007, -0.01, 0.013]} scale={0.0032} />
              </group>
            ))}
          </group>
          {/* Brows */}
          {[-1, 1].map((sd) => (
            <mesh
              key={sd}
              geometry={geo.brow}
              material={mats.hair}
              position={[sd * 0.07, 0.228, 0.176]}
              rotation={[0.15, 0, Math.PI / 2 + sd * 0.12]}
            />
          ))}
          {/* Nose, mouth, cheeks */}
          <mesh geometry={geo.ball} material={mats.skinShade} position={[0, 0.142, 0.196]} scale={[0.02, 0.018, 0.016]} />
          <mesh geometry={geo.mouth} material={mats.mouth} position={[0, 0.112, 0.184]} rotation={[0.2, 0, Math.PI + Math.PI * 0.125]} />
          {[-1, 1].map((sd) => (
            <mesh key={sd} geometry={geo.ball} material={mats.cheek} position={[sd * 0.112, 0.128, 0.158]} scale={[0.032, 0.02, 0.012]} />
          ))}
          {/* Hair: a smooth cap with a soft swept fringe peeking under the beanie */}
          <mesh geometry={geo.hairCap} material={mats.hair} position={[0, 0.205, -0.004]} rotation={[0.16, 0, 0]} scale={[0.985, 1, 0.97]} />
          {[
            [-0.095, 0.25, 0.168, 0.45],
            [-0.035, 0.258, 0.176, 0.3],
            [0.04, 0.254, 0.174, 0.18],
          ].map(([fx, fy, fz, rz], i) => (
            <mesh key={i} geometry={geo.ball} material={mats.hair} position={[fx, fy, fz]} rotation={[0.5, 0, rz]} scale={[0.075, 0.026, 0.04]} />
          ))}
          {[-1, 1].map((sd) => (
            <mesh key={sd} geometry={geo.ball} material={mats.hair} position={[sd * 0.186, 0.215, 0.0]} scale={[0.03, 0.06, 0.05]} />
          ))}

          {/* Cream ribbed beanie, pushed back a touch */}
          <group position={[0, 0.27, -0.012]} rotation={[-0.2, 0, 0.06]}>
            <mesh geometry={geo.beanieTop} material={mats.beanie} position={[0, 0.03, -0.004]} scale={[1, 1.24, 1]} castShadow={cast} />
            <mesh geometry={geo.beanieCuff} material={mats.beanieCuff} position={[0, 0.035, 0]} />
          </group>
        </group>
      </group>
    </group>
  );
}
