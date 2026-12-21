"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { nearestInteractable } from "@/game/interact";
import { hasArrived, stepPlayer, steerToward, type MoveInput } from "@/game/movement";
import { BOUNDS, COLLIDERS, INTERACTABLES } from "@/game/world";
import { exploreActions, getExplore, getExploreUi } from "@/lib/explore-store";

const idle: MoveInput = { x: 0, z: 0 };

/**
 * Advances Milo every frame (mounted before the character and camera so both read this frame's pose).
 * Input priority: keyboard, then joystick, then click-to-walk target.
 */
export function PlayerController() {
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const f = getExplore();
    const ui = getExploreUi();

    let input = idle;
    if (ui.active && !ui.card) {
      if (f.keys.x || f.keys.z) input = f.keys;
      else if (f.stick.x || f.stick.z) input = f.stick;
      else if (f.target) input = steerToward(f.player, f.target);
    }
    f.player = stepPlayer(f.player, input, dt, COLLIDERS, BOUNDS);

    if (!ui.active) return;
    if (f.target) {
      if (hasArrived(f.player, f.target)) exploreActions.arrived();
      else if (f.player.speed < 0.05) {
        // An obstacle stopped a click-walk short of its target: give up rather than push forever.
        f.stall += dt;
        if (f.stall > 0.6) exploreActions.cancelWalk();
      } else f.stall = 0;
    }
    exploreActions.setNearby(nearestInteractable(f.player, INTERACTABLES)?.id ?? null);
  });
  return null;
}

/** Invisible walk surface: click or tap the street to send Milo there. */
export function WalkSurface() {
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!getExploreUi().active) return;
    e.stopPropagation();
    exploreActions.walkTo({
      x: Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, e.point.x)),
      z: Math.max(BOUNDS.minZ, Math.min(BOUNDS.maxZ, e.point.z)),
    });
  };
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.17, 4]} onClick={onClick} visible={false}>
      <planeGeometry args={[50, 9]} />
      <meshBasicMaterial />
    </mesh>
  );
}
