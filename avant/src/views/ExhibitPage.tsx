import type { Metadata } from "next";
import Link from "next/link";
import { CaseTabs } from "@/components/case/CaseTabs";
import { Decisions } from "@/components/case/Decisions";
import { PaletteChips } from "@/components/case/PaletteChips";
import { JsonLd } from "@/components/JsonLd";
import { WatchLinks } from "@/components/series/WatchLinks";
import type { CaseStudy } from "@/data/cases";
import { seriesBriefHref } from "@/data/series";
import { localePath } from "@/i18n/config";
import type { Site } from "@/i18n/site";
import { fill } from "@/i18n/text";
import { pageAlternates, pageJsonLd, sharePreview } from "@/lib/seo";
import s from "./exhibit.module.css";

const PATH = "/active-jobs";

const numberOf = (study: CaseStudy) => study.number.replace("#", "");

function titleOf({ ui, content: { episode } }: Site): string {
  return fill(ui.episode.metaTitle, { n: numberOf(episode), business: episode.business });
}

export function exhibitMetadata(site: Site): Metadata {
  const { locale, content } = site;
  const { episode } = content;
  return {
    title: titleOf(site),
    description: episode.share.description,
    alternates: pageAlternates(locale, PATH),
    ...sharePreview({ ...episode.share, path: localePath(locale, PATH) }, site),
  };
}

export function ExhibitPage({ site }: { site: Site }) {
  const { locale, ui, content } = site;
  const { episode: study, series } = content;
  const episodeNo = numberOf(study);
  const next = String(Number(episodeNo) + 1).padStart(2, "0");
  return (
    <main id="main" className={s.page}>
      <JsonLd json={pageJsonLd({ title: titleOf(site), path: PATH }, site)} />
      <header className={s.head}>
        <div className={s.headText}>
          <p className="label">
            {series.name} · {fill(ui.common.episode, { n: episodeNo })} · {study.status}
          </p>
          <h1 className={`${s.title} display`}>{study.title}</h1>
          <p className={`${s.where} caption`}>
            {study.business}, {study.neighborhood}
          </p>
          <WatchLinks ui={ui} className={s.watch} />
        </div>
        <div className={s.headAside}>
          <p className={s.summary}>{study.summary}</p>
          <aside className={s.disclosure} aria-label={ui.common.disclosureLabel}>
            <p className="label">{ui.common.disclosureTitle}</p>
            <p>{study.disclosure}</p>
          </aside>
        </div>
      </header>

      <div className={s.grid}>
        <section aria-labelledby="concept-title" className={s.concept}>
          <h2 id="concept-title" className="sr-only">
            {ui.common.conceptTitle}
          </h2>
          <CaseTabs categories={study.categories} copy={ui.compare} />
        </section>

        <div className={s.side}>
          <PaletteChips id="palette-title" title={ui.common.palette} palette={study.palette} />
        </div>
      </div>

      <Decisions decisions={study.decisions} copy={ui.common} />

      <section className={s.next} aria-labelledby="next-title">
        <p className="label">{fill(ui.common.casting, { n: next })}</p>
        <h2 id="next-title" className={`${s.nextTitle} display`}>
          {ui.episode.nextTitle}
        </h2>
        <p className={s.nextBody}>{series.casting.body}</p>
        <div className={s.nextActions}>
          <Link href={localePath(locale, seriesBriefHref)} className="btn" data-tone="red">
            {series.casting.cta}
          </Link>
          <Link href={localePath(locale, "/client-brief")} className="btn" data-tone="line">
            {ui.episode.skipCamera}
          </Link>
        </div>
      </section>
    </main>
  );
}
