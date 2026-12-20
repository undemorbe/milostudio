"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { siteConfig } from "@/data/site-config";
import type { StyleId } from "@/data/styles";
import { getSceneState } from "@/lib/scene-store";
import { useQuality } from "./quality";
import { homeScrollOffset, shots } from "./shots";

const tmpPos = new THREE.Vector3();
const tmpTarget = new THREE.Vector3();

/** Each art direction holds the camera differently. */
const STYLE_CAMERA: Record<StyleId, { lift: number; back: number; fov: number; roll: number }> = {
  cozy: { lift: 0, back: 0, fov: 0, roll: 0 },
  // Long lens from further back, eye level: compressed, photographic.
  cinematic: { lift: -0.25, back: 4.5, fov: -12, roll: 0 },
  // Dutch angle, low and close: poster diagonal.
  constructivist: { lift: -0.5, back: 2.5, fov: 4, roll: -0.13 },
  riso: { lift: 0.4, back: 1.5, fov: 0, roll: 0 },
  // Looking down into a model on a table.
  diorama: { lift: 7.5, back: 14, fov: -6, roll: 0 },
};

/**
 * Damped camera that eases between route shots, walks along the block with home scroll,
 * and leans gently toward the pointer on desktop. No shake, no orbit.
 */
export function CameraRig() {
  const { portrait, reducedMotion, tier } = useQuality();
  const lookAt = useRef(new THREE.Vector3());
  const roll = useRef(0);
  const lastPortrait = useRef<boolean | null>(null);

  useFrame((state, delta) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const s = getSceneState();
    const set = shots[s.shot];
    const shot = portrait ? set.portrait : set.landscape;
    const sc = STYLE_CAMERA[s.style];

    tmpPos.set(...shot.position);
    tmpTarget.set(...shot.target);

    if (s.shot === "home") {
      const off = portrait ? homeScrollOffset.portrait : homeScrollOffset.landscape;
      const p = s.scroll;
      const e = p * p * (3 - 2 * p); // ease so the walk starts and lands softly
      tmpPos.x += off.position[0] * e;
      tmpPos.y += off.position[1] * e;
      tmpPos.z += off.position[2] * e;
      tmpTarget.x += off.target[0] * e;
      tmpTarget.y += off.target[1] * e;
      tmpTarget.z += off.target[2] * e;
    }

    // Style: move back along the view direction, lift, change lens.
    const dir = tmpPos.clone().sub(tmpTarget).normalize();
    tmpPos.addScaledVector(dir, sc.back);
    tmpPos.y += sc.lift;
    const fov = shot.fov + sc.fov;

    if (siteConfig.features.pointerParallax && !reducedMotion && tier === "high") {
      tmpPos.x += s.pointer.x * 0.35;
      tmpPos.y += s.pointer.y * 0.14;
    }

    const snap = lastPortrait.current !== portrait || reducedMotion;
    lastPortrait.current = portrait;
    const k = snap ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 2.2);

    camera.position.lerp(tmpPos, k);
    lookAt.current.lerp(tmpTarget, k);
    camera.lookAt(lookAt.current);
    roll.current += (sc.roll - roll.current) * k;
    camera.rotateZ(roll.current);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov += (fov - camera.fov) * k;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
