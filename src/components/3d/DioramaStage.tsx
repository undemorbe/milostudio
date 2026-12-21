"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useQuality } from "./quality";
import { seeded } from "./rng";
import { radialTexture } from "./textures";
import { toon } from "./toon";

/**
 * The model's surroundings: a wooden board the block is built on, cut-paper skyline layers,
 * a paper moon, and a warm desk lamp over the whole thing.
 */
export function DioramaStage() {
  const get = useThree((s) => s.get);
  const { tier } = useQuality();
  const high = tier === "high";

  useEffect(() => {
    const { scene, gl } = get();
    scene.background = new THREE.Color("#26314a");
    scene.fog = null;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.1;
  }, [get]);

  const layers = useMemo(
    () =>
      [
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
        return { ...l, geo: new THREE.ShapeGeometry(shape), mat: toon({ color: l.color }) };
      }),
    [],
  );
  const board = useMemo(() => ({ top: toon({ color: "#7a5232" }), edge: toon({ color: "#3a2516" }) }), []);
  const moonGlow = useMemo(() => radialTexture("paper-moon-glow", "rgba(255,240,210,0.5)", "rgba(255,240,210,0)"), []);

  return (
    <group>
      <hemisphereLight args={["#e9e3d8", "#2f3650", 0.55]} />
      <directionalLight
        color="#ffe0b5"
        intensity={1.7}
        position={[-8, 16, 14]}
        castShadow={high}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-26}
        shadow-camera-right={28}
        shadow-camera-top={16}
        shadow-camera-bottom={-10}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight color="#9fb4e0" intensity={0.4} position={[10, 6, -4]} />

      <mesh position={[1, -0.63, 1]} material={board.top} receiveShadow>
        <boxGeometry args={[56, 1.2, 24]} />
      </mesh>
      <mesh position={[1, -1.25, 1]} material={board.edge}>
        <boxGeometry args={[57, 0.06, 25]} />
      </mesh>
      {layers.map((l) => (
        <mesh key={l.z} geometry={l.geo} material={l.mat} position={[0, 0, l.z]} />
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
