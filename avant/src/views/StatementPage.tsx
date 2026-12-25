import type { Metadata } from "next";
import { Painting } from "@/components/art/Painting";
import { WallLabel } from "@/components/art/WallLabel";
import { JsonLd } from "@/components/JsonLd";
import { LinkedLine } from "@/components/LinkedLine";
import { siteConfig } from "@/data/site-config";
import { localePath } from "@/i18n/config";
import { artworkOf, type Site } from "@/i18n/site";
import { fill } from "@/i18n/text";
import { pageAlternates, pageJsonLd, sharePreview } from "@/lib/seo";
import s from "./statement.module.css";

const PATH = "/readme";

export function statementMetadata(site: Site): Metadata {
  const { locale, ui } = site;
  const { metaTitle: title, metaDescription: description } = ui.studio;
  return {
    title,
    description,
    alternates: pageAlternates(locale, PATH),
    ...sharePreview({ title, description, path: localePath(locale, PATH) }, site),
  };
}

export function StatementPage({ site }: { site: Site }) {
  const { locale, ui, content } = site;
  const { studio } = ui;
  const boy = artworkOf(site, "boy-with-knapsack");
  const socialsLive = siteConfig.socials.filter((so) => so.id !== "email" && so.href);

  return (
    <main id="main" className={s.page}>
      <JsonLd json={pageJsonLd({ title: site.ui.studio.metaTitle, path: PATH }, site)} />
      <div className={s.portrait}>
        <figure>
          <Painting art={boy} sizes="(min-width: 1024px) 30vw, 80vw" eager />
          <WallLabel art={boy} license={ui.common.publicDomain} />
        </figure>
        {/* A wall label for Milo himself, in the same format. */}
        <div className={s.miloLabel}>
          <span className={s.miloName}>Milo</span>
          <span>
            <i className="caption">{studio.portraitTitle}</i>, 2026
          </span>
          <span className={s.miloMeta}>{studio.portraitMeta}</span>
          <span className={s.miloNote}>{studio.portraitNote}</span>
        </div>
      </div>

      <article className={s.text}>
        <p className="label">
          {studio.label} <span aria-hidden>{"//"}</span> {ui.footer.location}
        </p>
        <h1 className={`${s.title} display`}>
          {studio.title} <span className={s.wide}>{studio.titleWide}</span>
        </h1>
        <p className={s.lead}>
          {studio.lead}
        </p>

        <ul className={s.list}>
          <li>
            {fill(studio.watch, { series: content.series.name })}
            {socialsLive.length === 0 && <span className={s.soon}> {studio.linksSoon}</span>}
          </li>
          <li>
            <LinkedLine text={studio.flip} href={localePath(locale, "/active-jobs")} />
          </li>
          <li>
            <LinkedLine text={studio.brands} href={localePath(locale, "/#work")} />
          </li>
          <li>
            <LinkedLine text={studio.together} href={localePath(locale, "/client-brief")} />
          </li>
        </ul>

        <h2 className={`${s.sub} label`}>{studio.whoTitle}</h2>
        {studio.who.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}

        <h2 className={`${s.sub} label`}>{studio.whyTitle}</h2>
        <p>{studio.why}</p>
        <ol className={s.theses}>
          {content.theses.map((t, i) => (
            <li key={`${t.year}-${i}`}>
              <span className={`${s.year} display`}>{t.year}</span>
              <span>{t.text}</span>
            </li>
          ))}
        </ol>

        <h2 className={`${s.sub} label`}>{studio.paletteTitle}</h2>
        <ul className={s.palette}>
          {content.studioPalette.map((c) => (
            <li key={c.hex}>
              <span className={s.swatch} style={{ background: c.hex }} aria-hidden />
              <span className={s.swatchName}>{c.name}</span>
              <span className={s.swatchFrom}>{c.from}</span>
            </li>
          ))}
        </ul>

        <h2 className={`${s.sub} label`}>{studio.fineTitle}</h2>
        <p className={s.fine}>{studio.fine}</p>
      </article>
    </main>
  );
}
