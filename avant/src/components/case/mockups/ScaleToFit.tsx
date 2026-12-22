"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Renders children at a fixed design size and scales them to fit the box (or to cover it), keeping crisp DOM text. */
export function ScaleToFit({ width, height, cover = false, children }: { width: number; height: number; cover?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      setScale((cover ? Math.max : Math.min)(w / width, h / height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height, cover]);

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: "center", flex: "none" }}>{children}</div>
    </div>
  );
}
