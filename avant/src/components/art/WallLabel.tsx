import type { ReactNode } from "react";
import type { Artwork } from "@/data/art";
import s from "./WallLabel.module.css";

/** Museum wall label. `children` is our own note under the catalogue facts. */
export function WallLabel({ art, children, tone = "light" }: { art: Artwork; children?: ReactNode; tone?: "light" | "dark" }) {
  return (
    <figcaption className={s.label} data-tone={tone}>
      <span className={s.artist}>{art.artist}</span>
      <span className={s.title}>
        <i className="caption">{art.title}</i>, {art.date}
      </span>
      <span className={s.meta}>
        {art.medium}. {art.collection}. Public domain.
      </span>
      {children && <span className={s.note}>{children}</span>}
    </figcaption>
  );
}
