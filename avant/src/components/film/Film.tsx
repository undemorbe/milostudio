"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { FilmRender } from "@/data/renders";
import { withBasePath } from "@/lib/base-path";
import { filmsAllowed } from "@/lib/motion";
import s from "./Film.module.css";

type Props = {
  film: FilmRender;
  /** Empty for decoration. */
  alt: string;
  /** Same contract as next/image `sizes`; for the poster. */
  sizes: string;
  /** Above the fold: fetch the poster early. */
  eager?: boolean;
  className?: string;
};

/**
 * A pre-rendered 3D loop. Loads when it comes near the screen, plays only while it is on it, and stays a still
 * picture under reduced motion, with Save-Data, or when the browser refuses autoplay.
 * `data-phase` (still | intro | loop | poster) says which layer is on top; see Film.module.css.
 */
export function Film({ film, alt, sizes, eager = false, className }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLVideoElement>(null);
  const loopRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const loop = loopRef.current;
    const intro = introRef.current;
    if (!root || !loop) return;
    const show = (phase: "still" | "intro" | "loop" | "poster") => {
      root.dataset.phase = phase;
    };
    if (!filmsAllowed()) {
      show("poster");
      return;
    }

    let current = intro ?? loop;
    let visible = false;
    const play = () => {
      current.play().catch((error: DOMException) => {
        // AbortError only means we paused it again while it was loading.
        if (error.name !== "AbortError") show("poster");
      });
    };

    const listeners = new AbortController();
    const { signal } = listeners;
    loop.addEventListener("playing", () => show("loop"), { signal });
    intro?.addEventListener(
      "playing",
      () => {
        show("intro");
        loop.preload = "auto";
      },
      { signal },
    );
    intro?.addEventListener(
      "ended",
      () => {
        current = loop;
        if (visible) play();
      },
      { signal },
    );

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) play();
        else current.pause();
      },
      { rootMargin: "120px" },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      listeners.abort();
      intro?.pause();
      loop.pause();
    };
  }, [film]);

  const video = { muted: true, playsInline: true, width: film.width, height: film.height, tabIndex: -1, "aria-hidden": true, disablePictureInPicture: true };
  return (
    <div
      ref={rootRef}
      className={`${s.film} ${className ?? ""}`}
      style={{ aspectRatio: `${film.width} / ${film.height}` }}
      data-phase="still"
      data-opens={film.intro ? "" : undefined}
      suppressHydrationWarning
    >
      <Image
        src={withBasePath(film.poster)}
        alt={alt}
        width={film.width}
        height={film.height}
        sizes={sizes}
        preload={eager}
        loading={eager ? "eager" : "lazy"}
        className={s.poster}
      />
      {film.intro && <video ref={introRef} className={s.intro} src={withBasePath(film.intro)} preload="none" {...video} />}
      <video ref={loopRef} className={s.loop} src={withBasePath(film.loop)} preload="none" loop {...video} />
    </div>
  );
}
