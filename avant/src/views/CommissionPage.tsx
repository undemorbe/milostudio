import type { Metadata } from "next";
import { Painting } from "@/components/art/Painting";
import { WallLabel } from "@/components/art/WallLabel";
import { CommissionFormFromQuery } from "@/components/forms/CommissionFormFromQuery";
import { artworkOf, type Site } from "@/i18n/site";
import { fill } from "@/i18n/text";
import { pageAlternates } from "@/lib/seo";
import s from "./commission.module.css";

export function commissionMetadata({ locale, ui }: Site): Metadata {
  return {
    title: ui.brief.metaTitle,
    description: ui.brief.metaDescription,
    alternates: pageAlternates(locale, "/client-brief"),
  };
}

export function CommissionPage({ site }: { site: Site }) {
  const { brief, common, form } = site.ui;
  const popova = artworkOf(site, "painterly-architectonic");

  return (
    <main id="main" className={s.page}>
      <div className={s.intro}>
        <p className="label">{brief.label}</p>
        <h1 className={s.title}>
          <span className={`${s.lets} display`}>{brief.title[0]}</span>
          <span className={`${s.something} display`}>{brief.title[1]}</span>
        </h1>
        <p className={s.lede}>
          {brief.lede}
        </p>

        <figure className={s.art}>
          <Painting art={popova} sizes="(min-width: 1024px) 26vw, 56vw" shape="frame" eager />
          <WallLabel art={popova} license={common.publicDomain}>
            {brief.popovaNote}
          </WallLabel>
        </figure>

        <ol className={s.steps}>
          {site.content.process.map((p) => (
            <li key={p.step}>
              <span className="label">{fill(common.step, { n: p.step })}</span>
              <p className={s.stepTitle}>{p.title}</p>
              <p className={s.stepBody}>{p.body}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.contract}>
        <p className={`${s.contractHead} label`}>
          <span>{brief.contract}</span>
          <span>{brief.contractPlace}</span>
        </p>
        <CommissionFormFromQuery locale={site.locale} copy={form} />
      </div>
    </main>
  );
}
