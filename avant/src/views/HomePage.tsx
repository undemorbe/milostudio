import type { Metadata } from "next";
import Link from "next/link";
import { Painting } from "@/components/art/Painting";
import { RedesignCanvas } from "@/components/art/RedesignCanvas";
import { Seal } from "@/components/art/Seal";
import { WallLabel } from "@/components/art/WallLabel";
import { JsonLd } from "@/components/JsonLd";
import { LinkedLine } from "@/components/LinkedLine";
import { CaseVisualView } from "@/components/case/CaseVisual";
import { ExampleCard } from "@/components/case/ExampleCard";
import { Film } from "@/components/film/Film";
import { ScrubSequence } from "@/components/film/ScrubSequence";
import { Cube } from "@/components/motion/Cube";
import { Ribbon } from "@/components/motion/Ribbon";
import { Tilt } from "@/components/motion/Tilt";
import { EpisodeFlip } from "@/components/series/EpisodeFlip";
import { WatchLinks } from "@/components/series/WatchLinks";
import type { ArtworkId } from "@/data/art";
import { exampleHref, type Example } from "@/data/examples";
import type { Offer } from "@/data/offer";
import { blockSequence, bridgeFilm, cameraFilm, linksFilm, stepFilms } from "@/data/renders";
import { seriesBriefHref } from "@/data/series";
import { localePath } from "@/i18n/config";
import { artworkOf, type Site } from "@/i18n/site";
import { fill } from "@/i18n/text";
import { pageAlternates, websiteJsonLd } from "@/lib/seo";
import s from "./home.module.css";

export function homeMetadata({ locale }: Site): Metadata {
  return { alternates: pageAlternates(locale, "/") };
}

export function HomePage({ site }: { site: Site }) {
  const { locale, ui, content } = site;
  const { home, common } = ui;
  const { episode, series, unsure } = content;
  const stella = artworkOf(site, "brooklyn-bridge");
  const proun = artworkOf(site, "proun-99");
  const website = episode.categories.find((c) => c.id === "website") ?? episode.categories[0];
  const episodeNo = episode.number.replace("#", "");
  const nextNo = String(Number(episodeNo) + 1).padStart(2, "0");
  const briefHref = localePath(locale, "/client-brief");
  const castingHref = localePath(locale, seriesBriefHref);

  return (
    <main id="main">
      <JsonLd json={websiteJsonLd(site)} />
      {/* I. The offer, in one line, over a Brooklyn Bridge that builds itself */}
      <section className={s.hero} aria-labelledby="hero-title">
        <div className={s.heroText}>
          <p className={`${s.kicker} label`}>
            {home.kicker} <span aria-hidden>{"//"}</span> {home.kickerPlace}
          </p>
          <h1 id="hero-title" className={s.headline}>
            <span className={`${s.lead} label`}>{home.lead}</span>{" "}
            <span className={`${s.line} display`}>
              <span>{home.headline[0]}</span>
            </span>{" "}
            <span className={`${s.line} display`}>
              <span>{home.headline[1]}</span>
            </span>{" "}
            <span className={`${s.line} display`}>
              <span>{home.headline[2]}</span>
            </span>
          </h1>
        </div>
        <Film
          film={bridgeFilm}
          className={s.heroFilm}
          alt={home.heroAlt}
          sizes="(min-width: 1000px) 100vw, 170vw"
          eager
        />
        <div className={s.heroFoot}>
          <p className={s.lede}>{home.lede}</p>
          <div className={s.actions}>
            <Link href={briefHref} className="btn" data-tone="red">
              {common.startProject}
            </Link>
            <Link href="#work" className="btn" data-tone="line">
              {home.seeRedesigns}
            </Link>
          </div>
        </div>
      </section>

      <Ribbon items={home.ribbon.map((line) => fill(line, { n: episodeNo, business: episode.business }))} />

      {/* The same bridge as a painting: a redesign you can do with the cursor */}
      <section className={s.tryIt} aria-labelledby="try-title">
        <figure className={s.tryArt}>
          <span className={s.plane} aria-hidden />
          <RedesignCanvas art={stella} sizes="(min-width: 960px) 40vw, 100vw" />
          <Seal className={s.trySeal} text={home.seal} center={home.sealCenter} />
          <WallLabel art={stella} license={common.publicDomain} />
        </figure>
        <h2 id="try-title" className={s.tryTitle}>
          <span className="display">{home.tryTitle[0]}</span> <span className="display">{home.tryTitle[1]}</span>{" "}
          <span className="caption">{home.tryNote}</span>
        </h2>
      </section>

      {/* II. The three products. Nothing else is for sale. */}
      <section className={s.offers} aria-labelledby="offers-title">
        <header className={s.offersHead}>
          <p className="label">{home.offersLabel}</p>
          <h2 id="offers-title" className={s.offersTitle}>
            <span className="display">{home.offersTitle}</span> <span className="caption">{home.offersNote}</span>
          </h2>
        </header>

        {content.offers.map((o) => (
          <OfferRow key={o.id} site={site} offer={o} episodeNo={episodeNo} />
        ))}

        <aside className={s.unsure} aria-labelledby="unsure-title">
          <h3 id="unsure-title" className={s.unsureTitle}>
            {unsure.title}
          </h3>
          <p>{unsure.body}</p>
          <Link href={localePath(locale, "/client-brief?service=unsure")} className="btn" data-tone="line">
            {unsure.cta}
          </Link>
        </aside>
      </section>

      {/* III. Proof on real brands: concepts nobody ordered, each with a page of its own */}
      <section id="work" className={s.work} aria-labelledby="work-title">
        <header className={s.workHead}>
          <p className="label">{home.workLabel}</p>
          <h2 id="work-title" className={s.workTitle}>
            <span className="display">{home.workTitle}</span> <span className="caption">{home.workNote}</span>
          </h2>
          <p className={s.workNote}>{home.workDisclosure}</p>
        </header>
        <ul className={s.workGrid}>
          {content.examples.map((e) => (
            <li key={e.slug}>
              <ExampleCard example={e} kind={ui.work.kind[e.kind]} href={localePath(locale, exampleHref(e))} />
            </li>
          ))}
        </ul>
      </section>

      {/* IV. The show: every episode is a redesign you can watch and flip */}
      <section id="series" className={s.series} aria-labelledby="series-title">
        <header className={s.seriesHead}>
          <p className="label">{home.seriesLabel}</p>
          <h2 id="series-title" className={`${s.seriesTitle} display`}>
            {series.name}
          </h2>
          <div className={s.seriesIntro}>
            <div>
              <p className={s.seriesPitch}>{series.pitch}</p>
              <p className={s.seriesPromise}>{series.promise}</p>
            </div>
            <Film film={cameraFilm} className={s.seriesFilm} alt="" sizes="(min-width: 900px) 40vw, 90vw" />
          </div>
          <ol className={s.beats}>
            {series.beats.map((b, i) => (
              <li key={b.id}>
                <span className={`${s.beatNo} display`}>{i + 1}</span>
                <span className={s.beatTitle}>{b.title}</span>
                <span className={s.beatBody}>{b.body}</span>
              </li>
            ))}
          </ol>
        </header>

        <article className={s.episode} aria-labelledby="episode-title">
          <EpisodeFlip before={website.before} after={website.after} copy={ui.compare} />
          <div className={s.episodeText}>
            <p className="label">
              {fill(common.episode, { n: episodeNo })} · {episode.status.toLocaleLowerCase(locale)}
            </p>
            <h3 id="episode-title" className={`${s.episodeTitle} display`}>
              {episode.business}
            </h3>
            <p className={`${s.episodeWhere} caption`}>{episode.neighborhood}</p>
            <ol className={s.changes}>
              {website.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ol>
            <div className={s.actions}>
              <Link href={localePath(locale, "/active-jobs")} className="btn" data-tone="red">
                {home.openEpisode}
              </Link>
            </div>
            <WatchLinks ui={ui} className={s.watch} />
          </div>
        </article>

        <aside className={s.casting} aria-labelledby="casting-title">
          <p className="label">{fill(common.casting, { n: nextNo })}</p>
          <h3 id="casting-title" className={`${s.castingTitle} display`}>
            {series.casting.title}
          </h3>
          <p>{series.casting.body}</p>
          <Link href={castingHref} className="btn" data-tone="line">
            {series.casting.cta}
          </Link>
        </aside>

        <p className={`${s.disclosure} label`}>{series.disclosure}</p>
      </section>

      {/* V. One team from design to code: the scrollbar turns a flat page into a city block */}
      <section className={s.craft} aria-labelledby="craft-title">
        <ScrubSequence
          sequence={blockSequence}
          alt={home.craftAlt}
          sizes="(min-width: 1000px) 58vw, 100vw"
        >
          <p className="label">{home.craftLabel}</p>
          <h2 id="craft-title" className={s.craftTitle}>
            <span className="display">{home.craftTitle[0]}</span> <span className={`${s.built} display`}>{home.craftTitle[1]}</span>
          </h2>
          <p className={s.craftLede}>{home.craftLede}</p>
        </ScrubSequence>
        <div className={s.craftProof}>
        <figure className={s.craftArt}>
          <Painting art={proun} shape="frame" sizes="(min-width: 960px) 34vw, 80vw" />
          <Cube className={s.cube} size={150} />
          <WallLabel art={proun} license={common.publicDomain}>
            {home.prounNote}
          </WallLabel>
        </figure>
          <div className={s.capabilities}>
            {content.capabilities.map((c) => (
              <section key={c.id} aria-labelledby={`cap-${c.id}`}>
                <h3 id={`cap-${c.id}`} className="label">
                  {c.title}
                </h3>
                <ul>
                  {c.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      {/* VI. Process */}
      <section className={s.process} aria-labelledby="process-title">
        <h2 id="process-title" className={s.processTitle}>
          <span className="display">{home.processTitle}</span> <span className="caption">{home.processNote}</span>
        </h2>
        <ol className={s.steps}>
          {content.process.map((p, i) => (
            <li key={p.step} className={s.step}>
              <Film film={stepFilms[i]} className={s.solid} alt="" sizes="240px" />
              <p className="label">{fill(common.step, { n: p.step })}</p>
              <h3 className={s.stepTitle}>{p.title}</h3>
              <p className={s.stepBody}>{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* VII. Questions people ask before they hire anyone */}
      <section className={s.faq} aria-labelledby="faq-title">
        <h2 id="faq-title" className={s.faqTitle}>
          <span className="display">{home.faqTitle[0]}</span> <span className="display">{home.faqTitle[1]}</span>
        </h2>
        <div className={s.faqList}>
          {content.faq.map((f) => (
            <details key={f.q} className={s.qa}>
              <summary>
                <span>{f.q}</span>
                <span className={s.plus} aria-hidden />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* VIII. Closer */}
      <section className={s.closer} aria-labelledby="closer-title">
        <Film film={linksFilm} className={s.closerFilm} alt="" sizes="(min-width: 1000px) 60vw, 100vw" />
        <h2 id="closer-title" className={s.closerTitle}>
          <span className={`${s.sendLink} display`}>{home.closerTitle}</span>
          <span className={`${s.orIdea} caption`}>{home.closerNote}</span>
        </h2>
        <p className={s.closerBody}>{home.closerBody}</p>
        <div className={s.actions}>
          <Link href={briefHref} className="btn" data-tone="red">
            {common.startProject}
          </Link>
          <Link href={castingHref} className="btn" data-tone="line">
            {series.casting.cta}
          </Link>
        </div>
      </section>
    </main>
  );
}

type RowProps = { site: Site; offer: Offer; episodeNo: string };

/** One product: who it's for, what you get, one button. The visual is its proof. */
function OfferRow({ site, offer: o, episodeNo }: RowProps) {
  const { home } = site.ui;
  return (
    <article id={o.id} className={s.offer} data-offer={o.id} aria-labelledby={`offer-${o.id}`}>
      <div className={s.offerText}>
        <span className={`${s.offerNo} display`} aria-hidden>
          {o.number}
        </span>
        <h3 id={`offer-${o.id}`} className={`${s.offerName} display`}>
          {o.name}
        </h3>
        <p className={`${s.promise} caption`}>{o.promise}</p>
        <div className={s.offerLists}>
          <div>
            <h4 className="label">{home.forYou}</h4>
            <ul className={s.signs}>
              {o.signs.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="label">{home.youGet}</h4>
            <ul className={s.gets}>
              {o.deliverables.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
        <Link href={localePath(site.locale, `/client-brief?service=${o.id}`)} className="btn" data-tone={o.id === "redesign" ? "red" : "klein"}>
          {o.cta}
        </Link>
      </div>

      <div className={s.offerVisual}>
        {o.visual.kind === "case" ? (
          <RedesignVisual site={site} episodeNo={episodeNo} />
        ) : o.visual.kind === "examples" ? (
          <AppVisual examples={o.visual.examples} caption={home.appCaption} />
        ) : (
          <BuildVisual site={site} art={o.visual.art} note={o.visual.note} />
        )}
      </div>
    </article>
  );
}

/** The current episode: the old site behind, our phone version in front. */
function RedesignVisual({ site, episodeNo }: { site: Site; episodeNo: string }) {
  const { episode } = site.content;
  const { home, common } = site.ui;
  const { before, after } = episode.categories.find((c) => c.id === "website") ?? episode.categories[0];
  return (
    <figure className={s.stageFig}>
      <Tilt className={s.stage} max={9}>
        <div className={s.stageBefore} aria-hidden>
          <CaseVisualView visual={before} />
        </div>
        <div className={s.stagePhone} data-depth="1">
          <CaseVisualView visual={after} compact />
        </div>
        <span className={`${s.sticker} label`} data-depth="2">
          {fill(common.episodeShort, { n: episodeNo })}
        </span>
      </Tilt>
      <figcaption className={`${s.stageCaption} caption`}>
        <LinkedLine text={fill(home.redesignCaption, { business: episode.business, n: episodeNo })} href="#series" />
      </figcaption>
    </figure>
  );
}

/** Two app concepts as posters, one leaning over the other. */
function AppVisual({ examples: apps, caption }: { examples: Example[]; caption: string }) {
  return (
    <figure className={s.stageFig}>
      <Tilt className={s.posters} max={9}>
        {apps.map((e, i) => (
          <div key={e.slug} className={s.poster} data-depth={i + 1}>
            <CaseVisualView visual={e.after} compact />
          </div>
        ))}
      </Tilt>
      <figcaption className={`${s.stageCaption} caption`}>
        <LinkedLine text={fill(caption, { first: apps[0].business, second: apps[1].business })} href="#work" />
      </figcaption>
    </figure>
  );
}

function BuildVisual({ site, art: id, note }: { site: Site; art: ArtworkId; note: string }) {
  const art = artworkOf(site, id);
  return (
    <figure className={s.zeroFig}>
      <Tilt className={s.zero} max={8}>
        <Painting art={art} sizes="(min-width: 960px) 34vw, 80vw" />
        <span className={s.zeroPlane} data-depth="1" aria-hidden />
        <span className={`${s.zeroChip} label`} data-depth="2" aria-hidden>
          {site.ui.home.zero}
        </span>
      </Tilt>
      <WallLabel art={art} license={site.ui.common.publicDomain} tone="dark">
        {note}
      </WallLabel>
    </figure>
  );
}
