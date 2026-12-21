"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { sceneActions } from "@/lib/scene-store";
import { setSignFontFamily } from "./textures";
import { BrooklynWorld } from "./BrooklynWorld";
import { PostFX } from "./PostFX";
import { detectQuality, QualityContext, type Quality } from "./quality";

/** Client-only canvas host. Loaded via next/dynamic so the HTML is usable before 3D arrives. */
export default function WorldCanvas() {
  const [quality, setQuality] = useState<Quality | null>(null);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      // Signs should be painted with the site's condensed face, not a fallback.
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo");
      try {
        await Promise.race([document.fonts.load(`800 64px ${family}`), new Promise((r) => setTimeout(r, 1500))]);
      } catch {
        /* fall back to system font */
      }
      setSignFontFamily(family);
      if (!cancelled) setQuality(detectQuality());
    };
    void init();
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setQuality((q) => {
          const next = detectQuality();
          return q && q.portrait === next.portrait && q.tier === next.tier ? q : next;
        });
      });
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
    };
  }, []);

  if (!quality) return null;
  const high = quality.tier === "high";

  return (
    <QualityContext.Provider value={quality}>
      <Canvas
        shadows={high ? "soft" : false}
        dpr={high ? [1, 1.75] : [1, 1.25]}
        gl={{ antialias: high, powerPreference: "high-performance", alpha: false, stencil: false }}
        camera={{ position: [2.4, 1.6, 9], fov: 40, near: 0.1, far: 200 }}
        onCreated={({ gl }) => {
          gl.setClearColor("#26314a");
          requestAnimationFrame(() => sceneActions.setReady());
        }}
        aria-hidden
        tabIndex={-1}
      >
        <BrooklynWorld />
        <PostFX />
      </Canvas>
    </QualityContext.Provider>
  );
}
