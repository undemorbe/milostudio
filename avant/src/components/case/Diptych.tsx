"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { CaseCategory } from "@/data/cases";
import { AdaptiveVisual, CaseVisualView } from "./CaseVisual";
import s from "./Diptych.module.css";

/**
 * Before/after as a diptych cut by a red wedge. Drag only from the wedge (page scroll is never
 * hijacked on touch), arrow keys on the wedge, or the Before / After buttons.
 */
export function Diptych({ category, adaptive = false }: { category: Pick<CaseCategory, "label" | "before" | "after">; adaptive?: boolean }) {
  const Visual = adaptive ? AdaptiveVisual : CaseVisualView;
  const [pos, setPos] = useState(50); // % of width showing "before" from the left
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromClientX = useCallback((x: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    setPos(Math.min(100, Math.max(0, ((x - rect.left) / rect.width) * 100)));
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (dragging.current) setFromClientX(e.clientX);
  };
  const onPointerUp = () => {
    dragging.current = false;
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 20 : 5;
    if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - step));
    else if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + step));
    else if (e.key === "Home") setPos(0);
    else if (e.key === "End") setPos(100);
    else return;
    e.preventDefault();
  };

  return (
    <figure className={s.diptych}>
      <div className={s.tags}>
        <span className={`${s.tag} label`} data-side="before" style={{ opacity: pos > 10 ? 1 : 0 }}>
          Before · illustration
        </span>
        <span className={`${s.tag} label`} data-side="after" style={{ opacity: pos < 90 ? 1 : 0 }}>
          After · concept
        </span>
      </div>
      <div ref={box} className={s.frame}>
        {/* AFTER underneath, BEFORE clipped on top */}
        <div className={s.layer} data-side="after">
          <Visual visual={category.after} />
        </div>
        <div className={s.layer} data-side="before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} aria-hidden={pos === 0}>
          <Visual visual={category.before} />
        </div>

        <span className={s.cut} style={{ left: `${pos}%` }} aria-hidden />
        <button
          type="button"
          role="slider"
          aria-label={`${category.label}: drag to compare before and after`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}% before`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKey}
          className={s.wedge}
          style={{ left: `${pos}%` }}
        />
      </div>
      <div className={s.under}>
        <div className={s.switch} role="group" aria-label={`${category.label} view`}>
          <button type="button" className="btn" data-tone="line" onClick={() => setPos(100)} aria-pressed={pos === 100}>
            Before
          </button>
          <button type="button" className="btn" data-tone="line" onClick={() => setPos(0)} aria-pressed={pos === 0}>
            After
          </button>
        </div>
        <figcaption className={s.caption}>
          <span>Before: {category.before.caption}</span>
          <span>After: {category.after.caption}</span>
        </figcaption>
      </div>
    </figure>
  );
}
