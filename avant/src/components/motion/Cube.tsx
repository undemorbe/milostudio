import type { CSSProperties } from "react";
import s from "./Cube.module.css";

const FACES = ["front", "back", "right", "left", "top", "bottom"] as const;

/**
 * Lissitzky's Proun cube, built for real: six CSS planes in 3D, no WebGL.
 * Black, grey and white faces like the painting, plus the studio's Klein and red on the hidden sides.
 * Turns slowly; under reduced motion it rests at the painting's isometric angle.
 */
export function Cube({ size = 180, className, label }: { size?: number; className?: string; label?: string }) {
  return (
    <div
      className={`${s.scene} ${className ?? ""}`}
      style={{ "--size": `${size}px` } as CSSProperties}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <div className={s.cube}>
        {FACES.map((f) => (
          <span key={f} className={s.face} data-face={f} />
        ))}
      </div>
      <span className={s.shadow} />
    </div>
  );
}
