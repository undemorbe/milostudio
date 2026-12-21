import Link from "next/link";
import { Painting } from "@/components/art/Painting";
import { RedesignCanvas } from "@/components/art/RedesignCanvas";
import { Seal } from "@/components/art/Seal";
import { WallLabel } from "@/components/art/WallLabel";
import { CaseVisualView } from "@/components/case/CaseVisual";
import { getArtwork } from "@/data/art";
import { getActiveCase } from "@/data/cases";
import { theses, works } from "@/data/manifesto";
import { process, services } from "@/data/services";
import { siteConfig } from "@/data/site-config";
import s from "./page.module.css";

const GLYPHS = ["circle", "triangle", "square", "line"] as const;

export default function HomePage() {
  const stella = getArtwork("brooklyn-bridge");
  const kandinsky = getArtwork("composition-8");
  const blackSquare = getArtwork("black-square");
  const episode = getActiveCase();
  const website = episode.categories.find((c) => c.id === "website") ?? episode.categories[0];

  return (
    <main id="main">
      {/* I. Hero: a real painting you can redesign with the cursor */}
      <section className={s.hero} aria-labelledby="hero-title">
        <div className={s.heroText}>
          <p className={`${s.kicker} label`}>
            {siteConfig.name} <span aria-hidden>{"//"}</span> {siteConfig.location}
          </p>
          <h1 id="hero-title" className={s.headline}>
            <span className={`${s.small} display`}>Small</span>
            <span className={s.row}>
              <span className={`${s.ideas} display`}>ideas.</span>
              <span className={`${s.city} caption`}>big city.</span>
            </span>
          </h1>
          <p className={s.lede}>
            {siteConfig.supportingLine} Made in Brooklyn by Milo, 19, one shop at a time.
          </p>
          <div className={s.actions}>
            <Link href="/active-jobs" className="btn" data-tone="klein">
              See Exhibit Nº01
            </Link>
            <Link href="/client-brief" className="btn" data-tone="red">
              Commission a redesign
            </Link>
          </div>
        </div>

        <figure className={s.heroArt}>
          <span className={s.plane} aria-hidden />
          <RedesignCanvas art={stella} sizes="(min-width: 960px) 44vw, 100vw" />
          <Seal className={s.heroSeal} text="Move across the painting · this is a redesign · " center="Try it" />
          <WallLabel art={stella}>Move across it. Same bridge, new system. That&apos;s what a redesign is.</WallLabel>
        </figure>
      </section>

      {/* II. Manifesto: pure type on black */}
      <section className={s.manifesto} aria-labelledby="manifesto-title">
        <h2 id="manifesto-title" className={s.manifestoTitle}>
          <span className={`${s.narrowest} display`}>The avant-garde</span>
          <span className={`${s.widest} display`}>always worked</span>
          <span className={`${s.forShops} display`}>for shops.</span>
        </h2>
        <ol className={s.theses}>
          {theses.map((t, i) => (
            <li key={`${t.year}-${i}`} className={s.thesis} data-now={i === theses.length - 1 || undefined}>
              <span className={`${s.year} display`}>{t.year}</span>
              <p>{t.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* III. Services, each hung next to a painting that already did that job */}
      <section className={s.works} aria-labelledby="works-title">
        <header className={s.worksHead}>
          <p className="label">On the counter</p>
          <h2 id="works-title" className={s.worksTitle}>
            <span className="display">Three works,</span> <span className={`${s.properly} caption`}>done properly.</span>
          </h2>
          <p className={s.worksLede}>For the shops that make a block feel like a neighborhood. Pick one or all three.</p>
        </header>
        {works.map((w, i) => {
          const service = services.find((sv) => sv.id === w.service);
          if (!service) return null;
          const art = getArtwork(w.art);
          return (
            <article key={w.service} className={s.work} data-shape={w.shape} aria-labelledby={`work-${w.service}`}>
              <figure className={s.workArt}>
                <Painting art={art} shape={w.shape} duotone sizes="(min-width: 960px) 34vw, 90vw" />
                <WallLabel art={art}>{w.why}</WallLabel>
              </figure>
              <div className={s.workText}>
                <span className={`${s.workNum} display`} aria-hidden>
                  {i + 1}
                </span>
                <p className="label">
                  Work Nº{i + 1} · {service.code}
                </p>
                <h3 id={`work-${w.service}`} className="display">
                  {service.title}
                </h3>
                <p className={s.workBody}>{service.body}</p>
                <ul className={s.deliverables}>
                  {service.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <Link href={`/client-brief?service=${service.id}`} className="btn" data-tone="line">
                  Commission this
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* IV. Current exhibit, on a Klein-blue wall */}
      <section className={s.exhibit} aria-labelledby="exhibit-title">
        <div className={s.exhibitText}>
          <p className="label">
            Exhibit {episode.number} · {episode.status}
          </p>
          <h2 id="exhibit-title" className={`${s.exhibitTitle} display`}>
            {episode.business}
          </h2>
          <p className="label">{episode.neighborhood}</p>
          <p className={s.exhibitBody}>{episode.summary}</p>
          <div className={s.actions}>
            <Link href="/active-jobs" className="btn" data-tone="red">
              View the exhibit
            </Link>
            <Link href="/active-jobs#vote" className="btn" data-tone="line">
              Vote on it
            </Link>
          </div>
        </div>
        <div className={s.exhibitArt}>
          <div className={s.phone}>
            <CaseVisualView visual={website.after} compact />
          </div>
          <Seal className={s.exhibitSeal} tone="red" text="Vote open · should it make the cut · " center="Vote" />
        </div>
      </section>

      {/* V. Process, scored like a Kandinsky */}
      <section className={s.process} aria-labelledby="process-title">
        <figure className={s.processArt}>
          <Painting art={kandinsky} sizes="(min-width: 960px) 46vw, 100vw" />
          <WallLabel art={kandinsky}>Kandinsky composed paintings the way you compose music. A project gets four movements and no noise.</WallLabel>
        </figure>
        <div className={s.processText}>
          <h2 id="process-title" className={s.processTitle}>
            <span className={`${s.compWord} display`}>Composition</span>
            <span className={`${s.compSub} display`}>in four moves</span>
          </h2>
          <ol className={s.moves}>
            {process.map((p, i) => (
              <li key={p.step} className={s.move}>
                <span className={s.glyph} data-glyph={GLYPHS[i % GLYPHS.length]} aria-hidden />
                <div>
                  <p className="label">Move {p.step}</p>
                  <h3 className={s.moveTitle}>{p.title}</h3>
                  <p className={s.moveBody}>{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* VI. Closer */}
      <section className={s.closer} aria-labelledby="closer-title">
        <figure className={s.closerArt}>
          <Painting art={blackSquare} sizes="(min-width: 960px) 30vw, 80vw" />
          <WallLabel art={blackSquare} tone="dark" />
        </figure>
        <div className={s.closerText}>
          <h2 id="closer-title" className={`${s.closerTitle} display`}>
            Malevich painted a black square.
            <span className={s.closerAnswer}>We&apos;ll start with your awning.</span>
          </h2>
          <p className={s.closerBody}>Run a shop in NYC, or anywhere, and something feels tired? Tell Milo about it. It takes two minutes.</p>
          <Link href="/client-brief" className="btn" data-tone="red">
            Send a brief
          </Link>
        </div>
      </section>
    </main>
  );
}
