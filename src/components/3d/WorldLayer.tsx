"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useExplore } from "@/lib/explore-store";
import { pathToShot, sceneActions, useSceneState } from "@/lib/scene-store";
import { hasWebGL } from "./quality";
import { StaticStreet } from "./StaticStreet";

const WorldCanvas = dynamic(() => import("./WorldCanvas"), { ssr: false });

/**
 * One persistent world behind every route. Each route gets its own camera shot,
 * so navigating feels like walking along the block rather than loading a page.
 */
export function WorldLayer() {
  const pathname = usePathname();
  const shot = pathToShot(pathname);
  const ready = useSceneState((s) => s.ready);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability probe must run client-side
    setWebgl(hasWebGL());
  }, []);

  useEffect(() => {
    sceneActions.setShot(shot);
    sceneActions.setHovered(null);
  }, [shot]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sceneActions.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const isHome = shot === "home";
  const walking = useExplore((s) => s.active) && isHome;

  return (
    <div className="fixed inset-0 z-0" data-shot={shot}>
      {/* Fallback / loading layer: painted street, visible until the 3D scene has rendered */}
      <div className={"absolute inset-0 transition-opacity duration-700 " + (ready && webgl ? "opacity-0" : "opacity-100")} aria-hidden>
        <StaticStreet />
      </div>
      {webgl && (
        <div className={"absolute inset-0 transition-opacity duration-1000 " + (ready ? "opacity-100" : "opacity-0")}>
          <WorldCanvas />
        </div>
      )}
      {/* Readability scrims: light on home, stronger behind reading pages */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isHome && !walking ? 1 : 0,
          background:
            "linear-gradient(90deg, color-mix(in srgb, var(--color-canvas) 78%, transparent) 0%, color-mix(in srgb, var(--color-canvas) 35%, transparent) 34%, transparent 55%), linear-gradient(0deg, color-mix(in srgb, var(--color-canvas) 60%, transparent) 0%, transparent 30%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isHome ? 0 : 1,
          background:
            "linear-gradient(90deg, color-mix(in srgb, var(--color-canvas) 92%, transparent) 0%, color-mix(in srgb, var(--color-canvas) 82%, transparent) 50%, color-mix(in srgb, var(--color-canvas) 45%, transparent) 100%)",
        }}
      />
    </div>
  );
}
