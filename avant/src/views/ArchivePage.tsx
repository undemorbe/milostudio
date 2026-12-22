import type { Metadata } from "next";
import { BlackSquareLock } from "@/components/archive/BlackSquareLock";
import { Painting } from "@/components/art/Painting";
import { WallLabel } from "@/components/art/WallLabel";
import { artworkOf, type Site } from "@/i18n/site";
import { pageAlternates } from "@/lib/seo";
import s from "./archive.module.css";

export function archiveMetadata({ locale, ui }: Site): Metadata {
  return {
    title: "0,10",
    description: ui.archive.metaDescription,
    alternates: pageAlternates(locale, "/archive"),
    robots: { index: false },
  };
}

export function ArchivePage({ site }: { site: Site }) {
  const { archive, common } = site.ui;
  const square = artworkOf(site, "black-square");
  return (
    <main id="main" className={s.room}>
      <h1 className="sr-only">{archive.heading}</h1>
      <p className={`${s.roomNo} display`} aria-hidden>
        0,10
      </p>
      <figure className={s.door}>
        <div className={s.canvas}>
          <Painting art={square} sizes="(min-width: 900px) 640px, 92vw" eager />
          <div className={s.inside}>
            <BlackSquareLock copy={archive} />
          </div>
        </div>
        <WallLabel art={square} license={common.publicDomain} tone="dark">
          {archive.note}
        </WallLabel>
      </figure>
    </main>
  );
}
