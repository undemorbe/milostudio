"use client";

import { useEffect } from "react";
import { getStyle, STYLES, type StyleId } from "@/data/styles";
import { sceneActions, useSceneState } from "@/lib/scene-store";

export const STYLE_PREVIEW_KEY = "milo-style-preview";

/**
 * Applies the previewed art direction: ?style=<id> or the Style Lab choice in localStorage.
 * Sets the 3D look via the scene store and UI tokens via html[data-style].
 */
export function StyleSync() {
  const style = useSceneState((s) => s.style);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("style");
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STYLE_PREVIEW_KEY);
    } catch {
      /* ignore */
    }
    const pick = [fromUrl, stored].find((v) => STYLES.some((s) => s.id === v)) as StyleId | undefined;
    if (pick) sceneActions.setStyle(pick);
  }, []);

  useEffect(() => {
    const def = getStyle(style);
    const root = document.documentElement;
    root.dataset.style = def.id;
    const map: Record<string, string> = {
      "--color-canvas": def.ui.canvas,
      "--color-surface": def.ui.surface,
      "--color-ink": def.ui.ink,
      "--color-muted": def.ui.muted,
      "--color-milo": def.ui.accent,
      "--color-line": def.ui.line,
    };
    for (const [k, v] of Object.entries(map)) root.style.setProperty(k, v);
    // Light paper themes need far less scrim, or the scene turns grey.
    root.style.setProperty("--scrim", def.id === "constructivist" || def.id === "riso" ? "0.3" : "1");
  }, [style]);

  return null;
}
