"use client";

import { useEffect, useRef, useState } from "react";
import type { CaseVisual } from "@/data/cases";
import type { Ui } from "@/i18n/types";
import { CaseVisualView } from "@/components/case/CaseVisual";
import s from "./EpisodeFlip.module.css";

type Side = "before" | "after";

type Props = { before: CaseVisual; after: CaseVisual; copy: Ui["compare"] };

/**
 * An episode as a card you flip: before on the front, after on the back, turned in 3D.
 * The first time it scrolls into view it turns over once by itself (not under reduced motion);
 * after that only the button turns it, so it never moves while someone is reading it.
 */
export function EpisodeFlip({ before, after, copy }: Props) {
  const [side, setSide] = useState<Side>("before");
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          if (!touched.current) setSide("after");
        }, 900);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const flip = () => {
    touched.current = true;
    setSide((v) => (v === "before" ? "after" : "before"));
  };

  return (
    <div ref={box} className={s.flip}>
      <div className={s.card} data-side={side}>
        <figure className={s.face} data-face="before" aria-hidden={side !== "before"}>
          <CaseVisualView visual={before} />
          <figcaption className={`${s.tag} label`}>{copy.before}</figcaption>
        </figure>
        <figure className={s.face} data-face="after" aria-hidden={side !== "after"}>
          <CaseVisualView visual={after} />
          <figcaption className={`${s.tag} label`} data-after>
            {copy.after}
          </figcaption>
        </figure>
      </div>
      <button type="button" className={`${s.toggle} label`} aria-pressed={side === "after"} onClick={flip}>
        <span className={s.toggleMark} aria-hidden />
        {side === "before" ? copy.flipToAfter : copy.flipToBefore}
      </button>
    </div>
  );
}
