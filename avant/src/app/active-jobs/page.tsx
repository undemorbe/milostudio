import type { Metadata } from "next";
import Link from "next/link";
import { Ballot } from "@/components/case/Ballot";
import { CaseTabs } from "@/components/case/CaseTabs";
import { WatchLinks } from "@/components/series/WatchLinks";
import { getActiveCase } from "@/data/cases";
import { series, seriesBriefHref } from "@/data/series";
import s from "./exhibit.module.css";

const study = getActiveCase();
const episodeNo = study.number.replace("#", "");

export const metadata: Metadata = {
  title: `Episode ${episodeNo}: ${study.business}`,
  description: study.share.description,
  alternates: { canonical: "/active-jobs" },
  openGraph: { title: study.share.title, description: study.share.description, url: "/active-jobs" },
  twitter: { card: "summary_large_image", title: study.share.title, description: study.share.description },
};

const SHAPES = ["square", "circle", "bar", "square", "circle"] as const;

export default function ExhibitPage() {
  const next = String(Number(episodeNo) + 1).padStart(2, "0");
  return (
    <main id="main" className={s.page}>
      <header className={s.head}>
        <div className={s.headText}>
          <p className="label">
            {series.name} · Episode {episodeNo} · {study.status}
          </p>
          <h1 className={`${s.title} display`}>{study.title}</h1>
          <p className={`${s.where} caption`}>
            {study.business}, {study.neighborhood}
          </p>
          <WatchLinks className={s.watch} />
        </div>
        <div className={s.headAside}>
          <p className={s.summary}>{study.summary}</p>
          <aside className={s.disclosure} aria-label="Disclosure">
            <p className="label">Wall text · disclosure</p>
            <p>{study.disclosure}</p>
          </aside>
        </div>
      </header>

      <div className={s.grid}>
        <section aria-labelledby="concept-title" className={s.concept}>
          <h2 id="concept-title" className="sr-only">
            The concept
          </h2>
          <CaseTabs categories={study.categories} />
        </section>

        <div className={s.side}>
          <Ballot study={study} />

          <section aria-labelledby="palette-title" className={s.palette}>
            <h2 id="palette-title" className="label">
              Palette, as a composition
            </h2>
            <ul className={s.chips}>
              {study.palette.map((p, i) => (
                <li key={p.hex} className={s.chip} data-shape={SHAPES[i % SHAPES.length]}>
                  <span className={s.swatch} style={{ background: p.hex }} aria-hidden />
                  <span className={s.chipName}>{p.name}</span>
                  <span className={`${s.chipHex} label`}>{p.hex}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section aria-labelledby="why-title" className={s.why}>
        <h2 id="why-title" className={`${s.whyTitle} display`}>
          Why it looks <span className={s.wide}>like this</span>
        </h2>
        <ol className={s.decisions}>
          {study.decisions.map((d, i) => (
            <li key={d.title} className={s.decision}>
              <span className={`${s.decisionNum} display`} aria-hidden>
                {i + 1}
              </span>
              <h3 className={s.decisionTitle}>{d.title}</h3>
              <p>{d.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={s.next} aria-labelledby="next-title">
        <p className="label">Episode {next} · casting</p>
        <h2 id="next-title" className={`${s.nextTitle} display`}>
          Your business could be next.
        </h2>
        <p className={s.nextBody}>{series.casting.body}</p>
        <div className={s.nextActions}>
          <Link href={seriesBriefHref} className="btn" data-tone="red">
            {series.casting.cta}
          </Link>
          <Link href="/client-brief" className="btn" data-tone="line">
            Skip the camera, start a project
          </Link>
        </div>
      </section>
    </main>
  );
}
