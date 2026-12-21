import { useId } from "react";
import s from "./Seal.module.css";

/** A round stamp with its text set on a circle. Slowly turns unless motion is reduced. */
export function Seal({ text, center, tone = "red", className }: { text: string; center?: string; tone?: "red" | "klein"; className?: string }) {
  const id = useId();
  return (
    <div className={[s.seal, className ?? ""].join(" ")} data-tone={tone} aria-hidden>
      <svg viewBox="0 0 200 200" className={s.ring}>
        <defs>
          <path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className={s.text}>
          <textPath href={`#${id}`} textLength="486" lengthAdjust="spacingAndGlyphs">
            {text}
          </textPath>
        </text>
      </svg>
      {center && <span className={`${s.center} display`}>{center}</span>}
    </div>
  );
}
