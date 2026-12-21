import type { Metadata } from "next";
import { BlackSquareLock } from "@/components/archive/BlackSquareLock";
import { Painting } from "@/components/art/Painting";
import { WallLabel } from "@/components/art/WallLabel";
import { getArtwork } from "@/data/art";
import s from "./archive.module.css";

export const metadata: Metadata = {
  title: "0,10",
  description: "Restricted. Try looking closer.",
  alternates: { canonical: "/archive" },
  robots: { index: false },
};

export default function ArchivePage() {
  const square = getArtwork("black-square");
  return (
    <main id="main" className={s.room}>
      <h1 className="sr-only">Restricted archive</h1>
      <p className={`${s.roomNo} display`} aria-hidden>
        0,10
      </p>
      <figure className={s.door}>
        <div className={s.canvas}>
          <Painting art={square} sizes="(min-width: 900px) 640px, 92vw" eager />
          <div className={s.inside}>
            <BlackSquareLock />
          </div>
        </div>
        <WallLabel art={square} tone="dark">
          Malevich first showed this square at an exhibition called 0,10. Our archive is less public. Try looking closer: conservators have
          found older paintings under the black.
        </WallLabel>
      </figure>
    </main>
  );
}
