"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { artSrc, type Artwork } from "@/data/art";
import { Painting } from "./Painting";
import s from "./RedesignCanvas.module.css";
import { createRedesignStage } from "./redesign-stage";

type Phase = "loading" | "live" | "fallback";

/**
 * The painting as a plain image first (fast, accessible, works without WebGL),
 * with the WebGL redesign layered on top once its texture is in.
 */
export function RedesignCanvas({ art, sizes }: { art: Artwork; sizes: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    // Same-origin optimized copy, so WebGL can read its pixels.
    const { props } = getImageProps({ src: artSrc(art), alt: "", width: 640, height: Math.round((640 * art.file.height) / art.file.width) });
    const stage = createRedesignStage(el, {
      imageUrl: props.src,
      reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onReady: () => setPhase("live"),
      onFail: () => setPhase("fallback"),
    });
    // No WebGL: the canvas never becomes visible and the plain painting stays.
    return () => stage?.dispose();
  }, [art]);

  return (
    <div className={s.stage} style={{ aspectRatio: `${art.file.width} / ${art.file.height}` }} data-phase={phase}>
      <Painting art={art} sizes={sizes} eager />
      <canvas ref={canvas} className={s.canvas} aria-hidden />
    </div>
  );
}
