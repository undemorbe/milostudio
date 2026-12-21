"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useQuality } from "./quality";
import { seeded } from "./rng";

/**
 * GPU snowfall: one draw call. Each flake falls, drifts on a slow wind and sways.
 * Flakes close to the camera are larger and softer, which reads as depth of field.
 */
export function Snowfall({ density = 1, size = 1, speed = 1 }: { density?: number; size?: number; speed?: number }) {
  const { tier, reducedMotion } = useQuality();
  const count = Math.round((tier === "high" ? 4200 : 1400) * density);

  const geometry = useMemo(() => {
    const r = seeded(4242);
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * 44;
      pos[i * 3 + 1] = r() * 16;
      pos[i * 3 + 2] = -4 + r() * 16;
      seed[i] = r();
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return geo;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: 1 },
          uSize: { value: 1 },
          uPixelRatio: { value: 1 },
          uColor: { value: new THREE.Color("#eef4ff") },
        },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uSpeed; uniform float uSize; uniform float uPixelRatio;
          attribute float aSeed;
          varying float vAlpha;
          void main() {
            vec3 p = position;
            float t = uTime * uSpeed;
            float fall = 0.55 + aSeed * 0.7;
            p.y = mod(p.y - t * fall, 16.0);
            p.x += sin(t * (0.4 + aSeed) + aSeed * 40.0) * 0.35 + t * 0.12;
            p.x = mod(p.x + 22.0, 44.0) - 22.0;
            p.z += cos(t * 0.5 + aSeed * 17.0) * 0.25;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            // Capped so a flake drifting past the lens never becomes a blot over the scene.
            gl_PointSize = min((1.6 + aSeed * 2.6) * uSize * uPixelRatio * (9.0 / -mv.z), 18.0 * uPixelRatio);
            vAlpha = smoothstep(3.0, 6.0, -mv.z) * (1.0 - smoothstep(18.0, 30.0, -mv.z)) * (0.55 + aSeed * 0.45);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.1, d) * vAlpha;
            if (a < 0.01) discard;
            gl_FragColor = vec4(uColor, a);
          }
        `,
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );
  useEffect(() => () => material.dispose(), [material]);

  const points = useRef<THREE.Points>(null);
  useFrame((state, dt) => {
    const mat = points.current?.material as THREE.ShaderMaterial | undefined;
    if (!mat) return;
    const u = mat.uniforms;
    u.uTime.value += Math.min(dt, 0.1);
    u.uSpeed.value = speed * (reducedMotion ? 0.25 : 1);
    u.uSize.value = size;
    u.uPixelRatio.value = Math.min(state.viewport.dpr, 2);
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} renderOrder={10} />;
}
