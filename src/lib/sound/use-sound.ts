"use client";

import { useCallback, useSyncExternalStore } from "react";
import { sound, type Sfx } from "./engine";

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const notify = () => listeners.forEach((l) => l());

export function useSound() {
  const enabled = useSyncExternalStore(
    subscribe,
    () => sound?.enabled ?? false,
    () => false,
  );

  const toggle = useCallback(async () => {
    if (!sound) return;
    if (sound.enabled) sound.disable();
    else {
      try {
        await sound.enable();
        sound.play("open");
      } catch {
        // Audio blocked by the browser: stay off, the toggle reflects reality.
      }
    }
    notify();
  }, []);

  return { enabled, toggle };
}

/** Fire-and-forget UI sound; silent unless the visitor turned sound on. */
export const playSfx = (name: Sfx) => sound?.play(name);
