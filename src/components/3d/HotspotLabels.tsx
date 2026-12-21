"use client";

import { Html } from "@react-three/drei";
import { useRouter } from "next/navigation";
import { useExplore } from "@/lib/explore-store";
import { sceneActions, useSceneState, type HotspotId } from "@/lib/scene-store";
import { playSfx } from "@/lib/sound/use-sound";

const LABELS: { id: HotspotId; href: string; file: string; action: string; position: [number, number, number] }[] = [
  { id: "storefront", href: "/active-jobs", file: "01_ACTIVE_JOBS", action: "VIEW CASE", position: [0.6, 3.75, 0.6] },
  { id: "studio", href: "/client-brief", file: "02_CLIENT_BRIEF", action: "START A PROJECT", position: [7.6, 3.75, 0.6] },
  { id: "cellar", href: "/archive", file: "00_ARCHIVE", action: "LOCKED", position: [4.55, 0.75, 1.25] },
];

/**
 * HTML labels pinned to the 3D hotspots. They duplicate the folder cards for pointer users,
 * so they're hidden from assistive tech and the tab order (the folder cards are the accessible path).
 */
export function HotspotLabels() {
  const router = useRouter();
  const shot = useSceneState((s) => s.shot);
  const hovered = useSceneState((s) => s.hovered);
  const ready = useSceneState((s) => s.ready);
  const walking = useExplore((s) => s.active);
  if (shot !== "home" || !ready || walking) return null;

  return (
    <>
      {LABELS.map((l) => (
        <Html key={l.id} position={l.position} center zIndexRange={[20, 10]} style={{ pointerEvents: "auto" }}>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            onPointerEnter={() => {
              sceneActions.setHovered(l.id);
              playSfx("tick");
            }}
            onPointerLeave={() => sceneActions.setHovered(null)}
            onClick={() => {
              playSfx("open");
              router.push(l.href);
            }}
            className="group flex cursor-pointer select-none items-center gap-2 whitespace-nowrap"
            style={{ opacity: hovered && hovered !== l.id ? 0.45 : 1, transition: "opacity 200ms" }}
          >
            <span className="tag" data-tone={l.id === "cellar" ? "warm" : undefined}>
              {l.file}
            </span>
            <span
              className={
                "type-label rounded-[3px] bg-canvas/80 px-1.5 py-0.5 text-ink transition-opacity duration-200 " +
                (hovered === l.id ? "opacity-100" : "opacity-0 group-hover:opacity-100")
              }
            >
              {l.action} →
            </span>
          </button>
        </Html>
      ))}
    </>
  );
}
