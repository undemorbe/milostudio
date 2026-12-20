"use client";

import { createContext, useContext } from "react";

export type Quality = {
  tier: "high" | "low";
  portrait: boolean;
  reducedMotion: boolean;
};

export const QualityContext = createContext<Quality>({ tier: "high", portrait: false, reducedMotion: false });
export const useQuality = () => useContext(QualityContext);

/** Coarse device tiering. Low = phones, small tablets, low-memory or low-core devices. */
export function detectQuality(): Quality {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  const low = w < 900 || coarse || mem <= 4 || cores <= 4;
  return {
    tier: low ? "low" : "high",
    portrait: h > w * 1.05,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
