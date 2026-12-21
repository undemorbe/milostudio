"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { siteConfig } from "@/data/site-config";
import { BOUNDS } from "@/game/world";
import { getExplore, getExploreUi } from "@/lib/explore-store";
import { getSceneState } from "@/lib/scene-store";
import { useQuality } from "./quality";
import { homeScrollOffset, shots } from "./shots";

const tmpPos = new THREE.Vector3();
const tmpTarget = new THREE.Vector3();
const dir = new THREE.Vector3();

/** Diorama framing: every authored shot is pulled back and up, as if leaning over a model on a table. */
const DIORAMA = { lift: 7.5, back: 14, fov: -6 };

/** Walk mode: over the shoulder of the model, high enough to read the street like a board game. */
const FOLLOW = {
  landscape: { offset: [0, 6.4, 10.6] as const, look: [0, 1.0, -1.2] as const, fov: 36 },
  portrait: { offset: [0, 6.4, 10.5] as const, look: [0, 0.9, -0.8] as const, fov: 50 },
};

/**
 * Damped camera: eases between route shots, walks along the block with home scroll,
 * follows Milo in walk mode, and leans gently toward the pointer on desktop. No shake, no orbit.
 */
export function CameraRig() {
  const { portrait, reducedMotion, tier } = useQuality();
  const lookAt = useRef(new THREE.Vector3(0, 2, 0));
  const lastPortrait = useRef<boolean | null>(null);

  useFrame((state, delta) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const s = getSceneState();
    const walking = getExploreUi().active && s.shot === "home";
    let fov: number;

    if (walking) {
      const f = portrait ? FOLLOW.portrait : FOLLOW.landscape;
      const p = getExplore().player;
      // Keep the camera inside the board so the edge of the model never fills the frame.
      const cx = THREE.MathUtils.clamp(p.x, BOUNDS.minX + 3, BOUNDS.maxX - 3);
      tmpTarget.set(cx + f.look[0], f.look[1], p.z + f.look[2]);
      tmpPos.set(cx + f.offset[0], f.offset[1], p.z + f.offset[2]);
      fov = f.fov;
    } else {
      const set = shots[s.shot];
      const shot = portrait ? set.portrait : set.landscape;
      tmpPos.set(...shot.position);
      tmpTarget.set(...shot.target);
      if (s.shot === "home") {
        const off = portrait ? homeScrollOffset.portrait : homeScrollOffset.landscape;
        const e = s.scroll * s.scroll * (3 - 2 * s.scroll); // ease so the walk starts and lands softly
        tmpPos.x += off.position[0] * e;
        tmpPos.y += off.position[1] * e;
        tmpPos.z += off.position[2] * e;
        tmpTarget.x += off.target[0] * e;
        tmpTarget.y += off.target[1] * e;
        tmpTarget.z += off.target[2] * e;
      }
      dir.copy(tmpPos).sub(tmpTarget).normalize();
      tmpPos.addScaledVector(dir, DIORAMA.back);
      tmpPos.y += DIORAMA.lift;
      fov = shot.fov + DIORAMA.fov;
    }

    if (siteConfig.features.pointerParallax && !reducedMotion && tier === "high" && !walking) {
      tmpPos.x += s.pointer.x * 0.35;
      tmpPos.y += s.pointer.y * 0.14;
    }

    const snap = lastPortrait.current !== portrait || reducedMotion;
    lastPortrait.current = portrait;
    // Following is tighter than shot-to-shot travel, so Milo never drifts out of frame.
    const rate = walking ? 4 : 2.2;
    const k = snap ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * rate);

    camera.position.lerp(tmpPos, k);
    lookAt.current.lerp(tmpTarget, k);
    camera.lookAt(lookAt.current);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov += (fov - camera.fov) * k;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
