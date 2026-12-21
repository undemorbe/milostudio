"use client";

import { useRef, useState } from "react";
import { exploreActions } from "@/lib/explore-store";

const RADIUS = 46;

/** Touch pad: drag from the centre to walk; push past the rim to run. Screen up = into the street. */
export function Joystick() {
  const origin = useRef<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const move = (cx: number, cy: number) => {
    const o = origin.current;
    if (!o) return;
    let dx = cx - o.x;
    let dy = cy - o.y;
    const d = Math.hypot(dx, dy);
    const run = d > RADIUS * 1.25;
    if (d > RADIUS) {
      dx = (dx / d) * RADIUS;
      dy = (dy / d) * RADIUS;
    }
    setKnob({ x: dx, y: dy });
    exploreActions.setStick({ x: dx / RADIUS, z: dy / RADIUS, run });
  };
  const end = () => {
    origin.current = null;
    setKnob({ x: 0, y: 0 });
    exploreActions.setStick({ x: 0, z: 0 });
  };

  return (
    <div
      aria-hidden
      className="pointer-events-auto absolute bottom-[calc(24px+env(safe-area-inset-bottom))] left-5 h-[124px] w-[124px] touch-none rounded-full border-2 border-cream/40 bg-canvas/40"
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => move(e.clientX, e.clientY)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span
        className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream shadow-[0_4px_0_rgb(0_0_0/0.25)]"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
