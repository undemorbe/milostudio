"use client";

import { useSyncExternalStore } from "react";
import type { StyleId } from "@/data/styles";

/**
 * Tiny shared store between the HTML UI and the 3D world.
 * Per-frame values (scroll, pointer) are read imperatively inside useFrame via getSceneState(),
 * so they never trigger React re-renders.
 */
export type ShotId = "home" | "active-jobs" | "client-brief" | "archive" | "readme";
export type HotspotId = "storefront" | "studio" | "cellar";

type SceneState = {
  shot: ShotId;
  /** 0..1 progress through the home page scroll. */
  scroll: number;
  /** Normalized pointer, -1..1. */
  pointer: { x: number; y: number };
  hovered: HotspotId | null;
  /** Increments to ask Milo to wave. */
  waveNonce: number;
  ready: boolean;
  /** Active art direction (Style Lab preview). */
  style: StyleId;
};

const state: SceneState = {
  shot: "home",
  scroll: 0,
  pointer: { x: 0, y: 0 },
  hovered: null,
  waveNonce: 0,
  ready: false,
  style: "cozy",
};

const listeners = new Set<() => void>();
let snapshot = { ...state };

function emit() {
  snapshot = { ...state };
  listeners.forEach((l) => l());
}

export const getSceneState = () => state;

export const sceneActions = {
  setShot(shot: ShotId) {
    if (state.shot === shot) return;
    state.shot = shot;
    emit();
  },
  /** Silent: read per frame, no re-render. */
  setScroll(v: number) {
    state.scroll = v;
  },
  setPointer(x: number, y: number) {
    state.pointer.x = x;
    state.pointer.y = y;
  },
  setHovered(h: HotspotId | null) {
    if (state.hovered === h) return;
    state.hovered = h;
    emit();
  },
  wave() {
    state.waveNonce += 1;
    emit();
  },
  setStyle(style: StyleId) {
    if (state.style === style) return;
    state.style = style;
    emit();
  },
  setReady() {
    if (state.ready) return;
    state.ready = true;
    emit();
  },
};

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSceneState<T>(select: (s: SceneState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(snapshot),
    () => select(snapshot),
  );
}

export function pathToShot(pathname: string): ShotId {
  const seg = pathname.split("/")[1] ?? "";
  if (seg === "active-jobs" || seg === "client-brief" || seg === "archive" || seg === "readme") return seg;
  return "home";
}
