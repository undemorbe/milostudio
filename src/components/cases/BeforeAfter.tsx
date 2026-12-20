"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { CaseCategory } from "@/data/cases";
import { playSfx } from "@/lib/sound/use-sound";
import { CaseVisualView } from "./CaseVisual";

/**
 * Before/after comparison. Drag only from the handle (so vertical page scroll is never hijacked
 * on touch), arrow keys on the handle, or the BEFORE / AFTER buttons.
 */
export function BeforeAfter({ category }: { category: CaseCategory }) {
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

  const show = (which: "before" | "after") => {
    playSfx("tick");
    setPos(which === "before" ? 100 : 0);
  };

  return (
    <figure>
      <div ref={box} className="relative aspect-[4/5] w-full select-none overflow-hidden rounded-lg border border-line bg-[#101217] sm:aspect-[43/32]">
        {/* AFTER underneath, BEFORE clipped on top */}
        <div className="absolute inset-0">
          <CaseVisualView visual={category.after} />
        </div>
        <div className="absolute inset-0 bg-[#16181d]" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} aria-hidden={pos === 0}>
          <CaseVisualView visual={category.before} />
        </div>

        <span className="tag pointer-events-none absolute left-3 top-3" data-tone="muted" style={{ opacity: pos > 8 ? 1 : 0 }}>
          BEFORE
        </span>
        <span className="tag pointer-events-none absolute right-3 top-3" style={{ opacity: pos < 92 ? 1 : 0 }}>
          AFTER · CONCEPT
        </span>

        {/* Divider + handle */}
        <div className="pointer-events-none absolute inset-y-0 w-px bg-ink/80" style={{ left: `${pos}%` }} />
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
          className="absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none place-items-center rounded-full border border-ink/70 bg-canvas/85 text-ink shadow-lg backdrop-blur"
          style={{ left: `${pos}%` }}
        >
          <span aria-hidden className="type-label">◂▸</span>
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label={`${category.label} view`}>
          <button type="button" onClick={() => show("before")} aria-pressed={pos === 100} className="btn btn-ghost h-11 min-h-11 px-4 text-[12px]">
            Before
          </button>
          <button type="button" onClick={() => show("after")} aria-pressed={pos === 0} className="btn btn-ghost h-11 min-h-11 px-4 text-[12px]">
            After
          </button>
        </div>
        <figcaption className="type-label max-w-[64ch] space-y-1 text-muted">
          <span className="block">BEFORE: {category.before.caption}</span>
          <span className="block">AFTER: {category.after.caption}</span>
        </figcaption>
      </div>
    </figure>
  );
}
