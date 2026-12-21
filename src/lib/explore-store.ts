"use client";

import { useSyncExternalStore } from "react";
import type { MoveInput, Player } from "@/game/movement";
import { FIND_COUNT, MILO_HOME, type InteractableId, type Vec2 } from "@/game/world";

/**
 * Walk mode state, shared by the HTML HUD and the 3D world.
 * UI fields re-render subscribers; per-frame fields (player, input) are read imperatively in useFrame.
 */
type UiState = {
  active: boolean;
  nearby: InteractableId | null;
  found: string[];
  /** Open discovery card (find id) or the "whole block" card. */
  card: string | null;
  /** Increments when Milo should use what's in front of him; the HUD performs the action. */
  trigger: { id: InteractableId; nonce: number } | null;
  /** True once the visitor has moved at least once (hides the controls hint). */
  moved: boolean;
};

type FrameState = {
  player: Player;
  keys: MoveInput;
  stick: MoveInput;
  target: Vec2 | null;
  pending: InteractableId | null;
  /** Seconds a click-walk has been stuck against something. */
  stall: number;
};

const FOUND_KEY = "milo-finds";
let triggerCount = 0;

const ui: UiState = { active: false, nearby: null, found: [], card: null, trigger: null, moved: false };
const frame: FrameState = {
  player: { x: MILO_HOME.x, z: MILO_HOME.z, heading: MILO_HOME.heading, speed: 0 },
  keys: { x: 0, z: 0 },
  stick: { x: 0, z: 0 },
  target: null,
  pending: null,
  stall: 0,
};

const listeners = new Set<() => void>();
let snapshot: UiState = { ...ui };
function emit() {
  snapshot = { ...ui };
  listeners.forEach((l) => l());
}

export const getExplore = () => frame;
export const getExploreUi = () => ui;

export const exploreActions = {
  enter() {
    if (ui.active) return;
    ui.active = true;
    ui.card = null;
    emit();
  },
  exit() {
    if (!ui.active) return;
    ui.active = false;
    ui.nearby = null;
    frame.target = null;
    frame.pending = null;
    frame.keys = { x: 0, z: 0 };
    frame.stick = { x: 0, z: 0 };
    emit();
  },
  setKeys(input: MoveInput) {
    frame.keys = input;
    if ((input.x || input.z) && !ui.moved) {
      ui.moved = true;
      emit();
    }
    if (input.x || input.z) {
      frame.target = null;
      frame.pending = null;
    }
  },
  setStick(input: MoveInput) {
    frame.stick = input;
    if ((input.x || input.z) && !ui.moved) {
      ui.moved = true;
      emit();
    }
    if (input.x || input.z) {
      frame.target = null;
      frame.pending = null;
    }
  },
  /** Click-to-walk; optionally use the thing once there. */
  walkTo(target: Vec2, use: InteractableId | null = null) {
    frame.target = target;
    frame.pending = use;
    frame.stall = 0;
    if (!ui.moved) {
      ui.moved = true;
      emit();
    }
  },
  cancelWalk() {
    frame.target = null;
    frame.pending = null;
    frame.stall = 0;
  },
  arrived() {
    frame.stall = 0;
    frame.target = null;
    const id = frame.pending;
    frame.pending = null;
    if (id) exploreActions.use(id);
  },
  setNearby(id: InteractableId | null) {
    if (ui.nearby === id) return;
    ui.nearby = id;
    emit();
  },
  use(id: InteractableId) {
    triggerCount += 1;
    ui.trigger = { id, nonce: triggerCount };
    emit();
  },
  /** The HUD acknowledges a trigger once acted on, so it never replays after a remount. */
  consumeTrigger(nonce: number) {
    if (ui.trigger?.nonce !== nonce) return;
    ui.trigger = null;
    emit();
  },
  markFound(id: string) {
    if (ui.found.includes(id)) return;
    ui.found = [...ui.found, id];
    try {
      localStorage.setItem(FOUND_KEY, JSON.stringify(ui.found));
    } catch {
      /* private mode: progress lasts for this visit only */
    }
    emit();
  },
  loadFound() {
    try {
      const raw = localStorage.getItem(FOUND_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) ui.found = parsed.filter((v): v is string => typeof v === "string");
    } catch {
      ui.found = [];
    }
    emit();
  },
  openCard(id: string | null) {
    ui.card = id;
    emit();
  },
};

export const isBlockComplete = (found: string[]) => found.length >= FIND_COUNT;

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useExplore<T>(select: (s: UiState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(snapshot),
    () => select(snapshot),
  );
}
