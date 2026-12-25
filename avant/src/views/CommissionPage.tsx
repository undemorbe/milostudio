import type { Metadata } from "next";
import { Painting } from "@/components/art/Painting";
import { WallLabel } from "@/components/art/WallLabel";
import { JsonLd } from "@/components/JsonLd";
import { CommissionFormFromQuery } from "@/components/forms/CommissionFormFromQuery";
import { localePath } from "@/i18n/config";
import { artworkOf, type Site } from "@/i18n/site";
import { fill } from "@/i18n/text";
import { pageAlternates, pageJsonLd, sharePreview } from "@/lib/seo";
import s from "./commission.module.css";

const PATH = "/client-brief";

export function commissionMetadata(site: Site): Metadata {
  const { locale, ui } = site;
  const { metaTitle: title, metaDescription: description } = ui.brief;
  return {
    title,
    description,
    alternates: pageAlternates(locale, PATH),
    ...sharePreview({ title, description, path: localePath(locale, PATH) }, site),
  };
}

export function CommissionPage({ site }: { site: Site }) {
  const { brief, common, form } = site.ui;
  const popova = artworkOf(site, "painterly-architectonic");

  return (
    <main id="main" className={s.page}>
      <JsonLd json={pageJsonLd({ title: site.ui.brief.metaTitle, path: PATH }, site)} />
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
