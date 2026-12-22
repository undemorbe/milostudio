"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { framePath, type SequenceRender } from "@/data/renders";
import { withBasePath } from "@/lib/base-path";
import { filmsAllowed } from "@/lib/motion";
import { frameAt, loadOrder, nearestLoaded, pinProgress } from "@/lib/scrub";
import s from "./ScrubSequence.module.css";

/** Share of the scroll that rests on the first and on the last frame. */
const HOLD = 0.08;
const PARALLEL_LOADS = 6;

type Props = { sequence: SequenceRender; alt: string; sizes: string; children: ReactNode };

/**
 * A pinned stage whose 3D picture is played by the scrollbar. Children sit next to the picture and can read
 * the progress as `var(--p)`, 0 to 1. Without motion it is an ordinary block with the last frame.
 */
export function ScrubSequence({ sequence, alt, sizes, children }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!track || !canvas || !context || !filmsAllowed()) return;

    const { dir, frames } = window.matchMedia("(max-width: 760px)").matches ? sequence.narrow : sequence.wide;
    const images = new Map<number, HTMLImageElement>();
    const loaded = new Set<number>();
    let stopped = false;
    let request = 0;
    let drawn = -1;

    const render = () => {
      request = 0;
      const progress = pinProgress(track.getBoundingClientRect(), window.innerHeight);
      track.style.setProperty("--p", progress.toFixed(4));
      const frame = nearestLoaded(loaded, frameAt(progress, frames, HOLD));
      const image = frame === null ? undefined : images.get(frame);
      if (frame === null || !image || frame === drawn) return;
      if (canvas.width !== image.naturalWidth) {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
      }
      context.drawImage(image, 0, 0);
      drawn = frame;
      track.dataset.live = "";
    };
    const schedule = () => {
      if (!request) request = requestAnimationFrame(render);
    };

    const queue = loadOrder(frames);
    const loadNext = async (): Promise<void> => {
      const frame = queue.shift();
      if (frame === undefined || stopped) return;
      const image = new window.Image();
      image.src = withBasePath(framePath(dir, frame));
      try {
        await image.decode();
        images.set(frame, image);
        loaded.add(frame);
        schedule();
      } catch {
        /* a missing frame is skipped: the nearest one stands in */
      }
      return loadNext();
    };

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();
        for (let i = 0; i < PARALLEL_LOADS; i++) void loadNext();
      },
      { rootMargin: "100% 0px" },
    );
    loader.observe(track);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      stopped = true;
      cancelAnimationFrame(request);
      loader.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      track.style.removeProperty("--p");
      delete track.dataset.live;
    };
  }, [sequence]);

  return (
    <div ref={trackRef} className={s.track}>
      <div className={s.pin}>
        <div className={s.text}>{children}</div>
        <div className={s.picture} style={{ aspectRatio: `${sequence.width} / ${sequence.height}` }}>
          <Image src={withBasePath(sequence.poster)} alt={alt} width={sequence.width} height={sequence.height} sizes={sizes} className={s.poster} />
          <canvas ref={canvasRef} className={s.canvas} aria-hidden />
        </div>
      </div>
    </div>
  );
}
