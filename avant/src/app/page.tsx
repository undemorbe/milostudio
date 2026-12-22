import Link from "next/link";
import { Painting } from "@/components/art/Painting";
import { RedesignCanvas } from "@/components/art/RedesignCanvas";
import { Seal } from "@/components/art/Seal";
import { WallLabel } from "@/components/art/WallLabel";
import { CaseVisualView } from "@/components/case/CaseVisual";
import { ExampleCard } from "@/components/case/ExampleCard";
import { Film } from "@/components/film/Film";
import { ScrubSequence } from "@/components/film/ScrubSequence";
import { Cube } from "@/components/motion/Cube";
import { Ribbon } from "@/components/motion/Ribbon";
import { Tilt } from "@/components/motion/Tilt";
import { EpisodeFlip } from "@/components/series/EpisodeFlip";
import { WatchLinks } from "@/components/series/WatchLinks";
import { getArtwork, type ArtworkId } from "@/data/art";
import { getActiveCase, type CaseVisual } from "@/data/cases";
import { examples, type Example } from "@/data/examples";
import { capabilities, faq, offers, process, unsure, type Offer } from "@/data/offer";
import { blockSequence, bridgeFilm, cameraFilm, linksFilm, stepFilms } from "@/data/renders";
import { series, seriesBriefHref } from "@/data/series";
import s from "./page.module.css";

export default function HomePage() {
  const stella = getArtwork("brooklyn-bridge");
  const proun = getArtwork("proun-99");
  const episode = getActiveCase();
  const website = episode.categories.find((c) => c.id === "website") ?? episode.categories[0];
  const episodeNo = episode.number.replace("#", "");

  return (
    <main id="main">
      {/* I. The offer, in one line, over a Brooklyn Bridge that builds itself */}
      <section className={s.hero} aria-labelledby="hero-title">
        <div className={s.heroText}>
          <p className={`${s.kicker} label`}>
            Web and app studio <span aria-hidden>{"//"}</span> Brooklyn, NY
          </p>
          <h1 id="hero-title" className={s.headline}>
            <span className={`${s.lead} label`}>Your website or app:</span>{" "}
            <span className={`${s.line} display`}>
              <span>Redesign</span>
            </span>{" "}
            <span className={`${s.line} display`}>
              <span>or build</span>
            </span>{" "}
            <span className={`${s.line} display`}>
              <span>from scratch.</span>
            </span>
          </h1>
        </div>
        <Film
          film={bridgeFilm}
          className={s.heroFilm}
          alt="A toy-like 3D Brooklyn Bridge in blue, white and black, with a red ball on its cable, a golden sun behind it and a small shop below."
          sizes="(min-width: 1000px) 100vw, 170vw"
          eager
        />
        <div className={s.heroFoot}>
          <p className={s.lede}>
            Milo Visual Lab designs and develops websites and apps for small businesses. Design and code by one team, from the first sketch to launch.
          </p>
          <div className={s.actions}>
            <Link href="/client-brief" className="btn" data-tone="red">
              Start a project
            </Link>
            <Link href="#work" className="btn" data-tone="line">
              See redesigns
            </Link>
          </div>
        </div>
      </section>

      <Ribbon
        items={[
          `Now showing: Episode ${episodeNo}, ${episode.business}`,
          "Every episode, one local business redesigned",
          "Next episode: your business?",
          "Websites and apps",
        ]}
      />

      {/* The same bridge as a painting: a redesign you can do with the cursor */}
      <section className={s.tryIt} aria-labelledby="try-title">
        <figure className={s.tryArt}>
          <span className={s.plane} aria-hidden />
          <RedesignCanvas art={stella} sizes="(min-width: 960px) 40vw, 100vw" />
          <Seal className={s.trySeal} text="Move across the painting · this is a redesign · " center="Try it" />
          <WallLabel art={stella} />
        </figure>
        <h2 id="try-title" className={s.tryTitle}>
          <span className="display">Same bridge,</span> <span className="display">new order.</span>{" "}
          <span className="caption">Move across it. That&apos;s a redesign.</span>
        </h2>
      </section>

      {/* II. The three products. Nothing else is for sale. */}
      <section className={s.offers} aria-labelledby="offers-title">
        <header className={s.offersHead}>
          <p className="label">What we sell</p>
          <h2 id="offers-title" className={s.offersTitle}>
            <span className="display">Three jobs.</span> <span className="caption">Pick yours.</span>
          </h2>
        </header>

        {offers.map((o) => (
          <OfferRow key={o.id} offer={o} episodeNo={episodeNo} episodeBusiness={episode.business} before={website.before} after={website.after} />
        ))}

        <aside className={s.unsure} aria-labelledby="unsure-title">
          <h3 id="unsure-title" className={s.unsureTitle}>
            {unsure.title}
          </h3>
          <p>{unsure.body}</p>
          <Link href="/client-brief?service=unsure" className="btn" data-tone="line">
            {unsure.cta}
          </Link>
        </aside>
      </section>

      {/* III. Proof on real brands: concepts nobody ordered, each with a page of its own */}
      <section id="work" className={s.work} aria-labelledby="work-title">
        <header className={s.workHead}>
          <p className="label">Redesign examples</p>
          <h2 id="work-title" className={s.workTitle}>
            <span className="display">Nobody asked.</span> <span className="caption">We redrew four real brands anyway.</span>
          </h2>
          <p className={s.workNote}>
            Independent concepts, not client work. None of these brands commissioned or approved them. The “before” pictures are our own
            schematic drawings.
          </p>
        </header>
        <ul className={s.workGrid}>
          {examples.map((e) => (
            <li key={e.slug}>
              <ExampleCard example={e} />
            </li>
          ))}
        </ul>
      </section>

      {/* IV. The show: every episode is a redesign you can watch, flip and vote on */}
      <section id="series" className={s.series} aria-labelledby="series-title">
        <header className={s.seriesHead}>
          <p className="label">The series</p>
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
          <EpisodeFlip before={website.before} after={website.after} />
          <div className={s.episodeText}>
            <p className="label">
              Episode {episodeNo} · {episode.status.toLowerCase()}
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
              <Link href="/active-jobs" className="btn" data-tone="red">
                Open the episode
              </Link>
              <Link href="/active-jobs#vote" className="btn" data-tone="line">
                Vote on it
              </Link>
            </div>
            <WatchLinks className={s.watch} />
          </div>
        </article>

        <aside className={s.casting} aria-labelledby="casting-title">
          <p className="label">Episode 0{Number(episodeNo) + 1} · casting</p>
          <h3 id="casting-title" className={`${s.castingTitle} display`}>
            {series.casting.title}
          </h3>
          <p>{series.casting.body}</p>
          <Link href={seriesBriefHref} className="btn" data-tone="line">
            {series.casting.cta}
          </Link>
        </aside>

        <p className={`${s.disclosure} label`}>{series.disclosure}</p>
      </section>

      {/* V. One team from design to code: the scrollbar turns a flat page into a city block */}
      <section className={s.craft} aria-labelledby="craft-title">
        <ScrubSequence
          sequence={blockSequence}
          alt="A web page layout seen from above rises into a small 3D city block with shops, awnings and a blue tower."
          sizes="(min-width: 1000px) 58vw, 100vw"
        >
          <p className="label">One team</p>
          <h2 id="craft-title" className={s.craftTitle}>
            <span className="display">Designed.</span> <span className={`${s.built} display`}>Then built.</span>
          </h2>
          <p className={s.craftLede}>No handoff between an agency and a developer. The people who draw your site are the people who ship it.</p>
        </ScrubSequence>
        <div className={s.craftProof}>
        <figure className={s.craftArt}>
          <Painting art={proun} shape="frame" sizes="(min-width: 960px) 34vw, 80vw" />
          <Cube className={s.cube} size={150} />
          <WallLabel art={proun}>
            Lissitzky called his Prouns a station where you change from painting to architecture. Our station: design to working code. The cube
            beside it is code, six planes in 3D.
          </WallLabel>
        </figure>
          <div className={s.capabilities}>
            {capabilities.map((c) => (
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
          <span className="display">How it goes</span> <span className="caption">four steps, no surprises.</span>
        </h2>
        <ol className={s.steps}>
          {process.map((p, i) => (
            <li key={p.step} className={s.step}>
              <Film film={stepFilms[i]} className={s.solid} alt="" sizes="240px" />
              <p className="label">Step {p.step}</p>
              <h3 className={s.stepTitle}>{p.title}</h3>
              <p className={s.stepBody}>{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* VII. Questions people ask before they hire anyone */}
      <section className={s.faq} aria-labelledby="faq-title">
        <h2 id="faq-title" className={s.faqTitle}>
          <span className="display">Straight</span> <span className="display">answers.</span>
        </h2>
        <div className={s.faqList}>
          {faq.map((f) => (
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
          <span className={`${s.sendLink} display`}>Send the link.</span>
          <span className={`${s.orIdea} caption`}>Or just the idea.</span>
        </h2>
        <p className={s.closerBody}>Two minutes on the brief. You get questions back, then a fixed quote. Want it on camera? Tick the series box.</p>
        <div className={s.actions}>
          <Link href="/client-brief" className="btn" data-tone="red">
            Start a project
          </Link>
          <Link href={seriesBriefHref} className="btn" data-tone="line">
            {series.casting.cta}
          </Link>
        </div>
      </section>
    </main>
  );
}

type RowProps = {
  offer: Offer;
  episodeNo: string;
  episodeBusiness: string;
  before: CaseVisual;
  after: CaseVisual;
};

/** One product: who it's for, what you get, one button. The visual is its proof. */
function OfferRow({ offer: o, episodeNo, episodeBusiness, before, after }: RowProps) {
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
            <h4 className="label">For you if</h4>
            <ul className={s.signs}>
              {o.signs.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="label">You get</h4>
            <ul className={s.gets}>
              {o.deliverables.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
        <Link href={`/client-brief?service=${o.id}`} className="btn" data-tone={o.id === "redesign" ? "red" : "klein"}>
          {o.cta}
        </Link>
      </div>

      <div className={s.offerVisual}>
        {o.visual.kind === "case" ? (
          <figure className={s.stageFig}>
            <Tilt className={s.stage} max={9}>
              <div className={s.stageBefore} aria-hidden>
                <CaseVisualView visual={before} />
              </div>
              <div className={s.stagePhone} data-depth="1">
                <CaseVisualView visual={after} compact />
              </div>
              <span className={`${s.sticker} label`} data-depth="2">
                Ep. {episodeNo}
              </span>
            </Tilt>
            <figcaption className={`${s.stageCaption} caption`}>
              Behind: a typical older site. In front: our concept for {episodeBusiness}, from Episode {episodeNo}.{" "}
              <Link href="#series">Flip it yourself.</Link>
            </figcaption>
          </figure>
        ) : o.visual.kind === "examples" ? (
          <AppVisual examples={o.visual.examples} />
        ) : (
          <BuildVisual art={o.visual.art} note={o.visual.note} />
        )}
      </div>
    </article>
  );
}

/** Two app concepts as posters, one leaning over the other. */
function AppVisual({ examples: apps }: { examples: Example[] }) {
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
        Our concepts for {apps.map((e) => e.business).join(" and ")}. <Link href="#work">See how we got there.</Link>
      </figcaption>
    </figure>
  );
}

function BuildVisual({ art: id, note }: { art: ArtworkId; note: string }) {
  const art = getArtwork(id);
  return (
    <figure className={s.zeroFig}>
      <Tilt className={s.zero} max={8}>
        <Painting art={art} sizes="(min-width: 960px) 34vw, 80vw" />
        <span className={s.zeroPlane} data-depth="1" aria-hidden />
        <span className={`${s.zeroChip} label`} data-depth="2" aria-hidden>
          Start: 0
        </span>
      </Tilt>
      <WallLabel art={art} tone="dark">
        {note}
      </WallLabel>
    </figure>
  );
}
