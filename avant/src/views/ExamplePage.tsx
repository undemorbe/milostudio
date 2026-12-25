import type { Metadata } from "next";
import Link from "next/link";
import { Decisions } from "@/components/case/Decisions";
import { Diptych } from "@/components/case/Diptych";
import { PaletteChips } from "@/components/case/PaletteChips";
import { JsonLd } from "@/components/JsonLd";
import { exampleDisclosure, exampleHref, nextExample, type Example } from "@/data/examples";
import { localePath } from "@/i18n/config";
import { exampleOf, offerOf, type Site } from "@/i18n/site";
import { fill, longDate, splitLink } from "@/i18n/text";
import { exampleJsonLd, pageAlternates, pageJsonLd, sharePreview } from "@/lib/seo";
import s from "./work.module.css";

function titleOf(example: Example, { ui }: Site): string {
  return fill(ui.work.metaTitle[example.kind], { business: example.business });
}

export function exampleMetadata(site: Site, slug: string): Metadata {
  const { locale, ui } = site;
  const example = exampleOf(site, slug);
  const title = titleOf(example, site);
  const description = fill(ui.work.metaDescription[example.kind], { summary: example.summary });
  const path = exampleHref(example);
  return {
    title,
    description,
    alternates: pageAlternates(locale, path),
    ...sharePreview({ title, description, path: localePath(locale, path) }, site),
  };
}

export function ExamplePage({ site, slug }: { site: Site; slug: string }) {
  const { locale, ui } = site;
  const { work, common } = ui;
  const example = exampleOf(site, slug);
  const next = nextExample(slug);
  const offer = offerOf(site, example.kind === "app" ? "app" : "redesign");

  return (
    <main id="main" className={s.page}>
      <JsonLd json={pageJsonLd({ title: titleOf(example, site), path: exampleHref(example) }, site)} />
      <JsonLd json={exampleJsonLd(example, site)} />
      <header className={s.head}>
        <div className={s.headText}>
          <p className="label">{work.label[example.kind]}</p>
          <h1 className={`${s.title} display`}>{example.title}</h1>
          <p className={`${s.where} caption`}>
            {example.business}. {example.about}.
          </p>
        </div>
        <div>
          <p className={s.summary}>{example.summary}</p>
          <aside className={s.disclosure} aria-label={common.disclosureLabel}>
            <p className="label">{common.disclosureTitle}</p>
            <p>{exampleDisclosure(example, work.disclosure)}</p>
          </aside>
        </div>
      </header>

      <section className={s.concept} aria-labelledby="concept-title">
        <h2 id="concept-title" className="sr-only">
          {common.conceptTitle}
        </h2>
        <Diptych category={{ label: example.business, before: example.before, after: example.after }} copy={ui.compare} adaptive />
      </section>

      <div className={s.notes}>
        <Observed example={example} site={site} />
        <section aria-labelledby="changes-title">
          <h2 id="changes-title" className="label">
            {work.changed}
          </h2>
          <ul className={s.changes}>
            {example.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </div>

      <Decisions decisions={example.decisions} copy={common} />

      <div className={s.making}>
        <section aria-labelledby="stack-title">
          <h2 id="stack-title" className="label">
            {work.stack}
          </h2>
          <ul className={s.tools}>
            {example.stack.tools.map((t) => (
              <li key={t} className="display">
                {t}
              </li>
            ))}
          </ul>
          <p className={s.stackBody}>{example.stack.body}</p>
        </section>
        <PaletteChips id="palette-title" title={common.palette} palette={example.palette} />
      </div>

      <section className={s.next} aria-labelledby="next-title">
        <p className="label">{work.yourTurn}</p>
        <h2 id="next-title" className={`${s.nextTitle} display`}>
          {work.nextTitle}
        </h2>
        <p className={s.nextBody}>{work.nextBody[example.kind]}</p>
        <div className={s.nextActions}>
          <Link href={localePath(locale, `/client-brief?service=${offer.id}`)} className="btn" data-tone="red">
            {offer.cta}
          </Link>
          <Link href={localePath(locale, exampleHref(next))} className="btn" data-tone="line">
            {fill(work.next, { business: next.business })}
          </Link>
        </div>
      </section>
    </main>
  );
}

/** Holds the place of the date, which is its own element, while the sentence around it is assembled. */
const DATE_SLOT = "\u0000";

function Observed({ example: { observed, source }, site: { locale, ui } }: { example: Example; site: Site }) {
  const [before, label, after] = splitLink(fill(ui.work.source, { label: source.label, date: DATE_SLOT }));
  const [seen, rest] = after.split(DATE_SLOT);
  return (
    <section aria-labelledby="observed-title">
      <h2 id="observed-title" className="label">
        {ui.work.observed}
      </h2>
      <ul className={s.observed}>
        {observed.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
      <p className={s.source}>
        {before}
        <a href={source.url} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
        {seen}
        <time dateTime={source.seen}>{longDate(locale, source.seen)}</time>
        {rest}
      </p>
    </section>
  );
}
