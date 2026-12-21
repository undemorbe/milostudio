import Image from "next/image";
import { artSrc, type Artwork } from "@/data/art";
import s from "./Painting.module.css";

export type PaintingShape = "bare" | "frame" | "circle" | "slant";

type Props = {
  art: Artwork;
  /** Same contract as next/image `sizes`. */
  sizes: string;
  shape?: PaintingShape;
  /** Klein-blue duotone until hovered (hover-capable devices only). */
  duotone?: boolean;
  /** Above the fold: load now and preload. */
  eager?: boolean;
  className?: string;
};

/** A public-domain painting (self-hosted copy of the Commons file), resized by next/image. */
export function Painting({ art, sizes, shape = "bare", duotone = false, eager = false, className }: Props) {
  return (
    <div className={[s.wrap, s[shape], duotone ? s.duotone : "", className ?? ""].join(" ")}>
      <Image
        src={artSrc(art)}
        alt={art.alt}
        width={art.file.width}
        height={art.file.height}
        sizes={sizes}
        preload={eager}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        className={s.img}
      />
    </div>
  );
}
