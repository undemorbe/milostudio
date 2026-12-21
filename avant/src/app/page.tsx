import Link from "next/link";
import { Painting } from "@/components/art/Painting";
import { RedesignCanvas } from "@/components/art/RedesignCanvas";
import { Seal } from "@/components/art/Seal";
import { WallLabel } from "@/components/art/WallLabel";
import { CaseVisualView } from "@/components/case/CaseVisual";
import { Cube } from "@/components/motion/Cube";
import { Ribbon } from "@/components/motion/Ribbon";
import { Tilt } from "@/components/motion/Tilt";
import { EpisodeFlip } from "@/components/series/EpisodeFlip";
import { WatchLinks } from "@/components/series/WatchLinks";
import { getArtwork, type ArtworkId } from "@/data/art";
import { getActiveCase, type CaseVisual } from "@/data/cases";
import { capabilities, faq, offers, process, unsure, type Offer } from "@/data/offer";
import { series, seriesBriefHref } from "@/data/series";
import s from "./page.module.css";

const GLYPHS = ["square", "circle", "triangle", "bar"] as const;

export default function HomePage() {
  const stella = getArtwork("brooklyn-bridge");
  const proun = getArtwork("proun-99");
  const episode = getActiveCase();
  const website = episode.categories.find((c) => c.id === "website") ?? episode.categories[0];
  const episodeNo = episode.number.replace("#", "");

  return (
    <main id="main">
      {/* I. The offer, in one line, next to a painting you can redesign with the cursor */}
      <section className={s.hero} aria-labelledby="hero-title">
        <div className={s.heroText}>
          <p className={`${s.kicker} label`}>
            Web studio <span aria-hidden>{"//"}</span> Brooklyn, NY <span aria-hidden>{"//"}</span> and a show about redesigns
          </p>
          <h1 id="hero-title" className={s.headline}>
            <span className={`${s.lead} label`}>Your website:</span>
            <span className={`${s.l1} display`}>Redesign</span>
            <span className={`${s.or} caption`}>or</span>
            <span className={`${s.l2} display`}>build from scratch.</span>
          </h1>
          <p className={s.lede}>
            Milo Visual Lab designs and develops websites for small businesses. We fix the site you have, or build a new one from a blank page.
            Design and code by one team, from the first sketch to launch.
          </p>
          <div className={s.actions}>
            <Link href="/client-brief" className="btn" data-tone="red">
              Start a project
            </Link>
            <Link href="#series" className="btn" data-tone="line">
              Watch a redesign
            </Link>
          </div>
        </div>

        <figure className={s.heroArt}>
          <span className={s.plane} aria-hidden />
          <RedesignCanvas art={stella} sizes="(min-width: 960px) 44vw, 100vw" />
          <Seal className={s.heroSeal} text="Move across the painting · this is a redesign · " center="Try it" />
          <WallLabel art={stella}>Move across it. Same bridge, new order. That&apos;s a redesign.</WallLabel>
        </figure>
      </section>

      <Ribbon
        items={[
          `Now showing: Episode ${episodeNo}, ${episode.business}`,
          "Every episode, one local business redesigned",
          "Next episode: your business?",
          "Redesign or build from scratch",
        ]}
      />

      {/* II. The two products. Nothing else is for sale. */}
      <section className={s.offers} aria-labelledby="offers-title">
        <header className={s.offersHead}>
          <p className="label">What we sell</p>
          <h2 id="offers-title" className={s.offersTitle}>
            <span className="display">Two jobs.</span> <span className="caption">Pick yours.</span>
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

      {/* III. The show: every episode is a redesign you can watch, flip and vote on */}
      <section id="series" className={s.series} aria-labelledby="series-title">
        <header className={s.seriesHead}>
          <p className="label">The series</p>
          <h2 id="series-title" className={`${s.seriesTitle} display`}>
            {series.name}
          </h2>
          <p className={s.seriesPitch}>{series.pitch}</p>
          <p className={s.seriesPromise}>{series.promise}</p>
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

      {/* IV. One team from design to code: a flat cube in a painting, then the same cube built */}
      <section className={s.craft} aria-labelledby="craft-title">
        <figure className={s.craftArt}>
          <Painting art={proun} shape="frame" sizes="(min-width: 960px) 34vw, 80vw" />
          <Cube className={s.cube} size={150} />
          <WallLabel art={proun}>
            Lissitzky called his Prouns a station where you change from painting to architecture. Our station: design to working code. The cube
            beside it is code, six planes in 3D.
          </WallLabel>
        </figure>
        <div className={s.craftText}>
          <p className="label">One team</p>
          <h2 id="craft-title" className={s.craftTitle}>
            <span className={`${s.designed} display`}>Designed.</span>
            <span className={`${s.built} display`}>Then built.</span>
          </h2>
          <p className={s.craftLede}>No handoff between an agency and a developer. The people who draw your site are the people who ship it.</p>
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

      {/* V. Process */}
      <section className={s.process} aria-labelledby="process-title">
        <h2 id="process-title" className={s.processTitle}>
          <span className="display">How it goes</span> <span className="caption">four steps, no surprises.</span>
        </h2>
        <ol className={s.steps}>
          {process.map((p, i) => (
            <li key={p.step} className={s.step}>
              <span className={s.glyph} data-glyph={GLYPHS[i % GLYPHS.length]} aria-hidden />
              <p className="label">Step {p.step}</p>
              <h3 className={s.stepTitle}>{p.title}</h3>
              <p className={s.stepBody}>{p.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* VI. Questions people ask before they hire anyone */}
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

      {/* VII. Closer */}
      <section className={s.closer} aria-labelledby="closer-title">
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
        ) : (
          <BuildVisual art={o.visual.art} note={o.visual.note} />
        )}
      </div>
    </article>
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
