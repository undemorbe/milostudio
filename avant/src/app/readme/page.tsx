import type { Metadata } from "next";
import Link from "next/link";
import { Painting } from "@/components/art/Painting";
import { WallLabel } from "@/components/art/WallLabel";
import { getArtwork } from "@/data/art";
import { studioPalette } from "@/data/manifesto";
import { siteConfig } from "@/data/site-config";
import s from "./statement.module.css";

export const metadata: Metadata = {
  title: "Statement",
  description: "Milo Visual Lab is a small creative studio in Brooklyn rebuilding the internet's favorite local businesses.",
  alternates: { canonical: "/readme" },
};

export default function StatementPage() {
  const boy = getArtwork("boy-with-knapsack");
  const socialsLive = siteConfig.socials.filter((so) => so.id !== "email" && so.href);

  return (
    <main id="main" className={s.page}>
      <div className={s.portrait}>
        <figure>
          <Painting art={boy} sizes="(min-width: 1024px) 30vw, 80vw" eager />
          <WallLabel art={boy} />
        </figure>
        {/* A wall label for Milo himself, in the same format. */}
        <div className={s.miloLabel}>
          <span className={s.miloName}>Milo</span>
          <span>
            <i className="caption">Painterly Realism of a Boy with a Crossbody Bag</i>, 2026
          </span>
          <span className={s.miloMeta}>Green wool sweater, cream knit beanie, one cobalt tag. Lives and works in Williamsburg, Brooklyn.</span>
          <span className={s.miloNote}>Malevich painted a boy with a knapsack as two squares. Ours comes with a tag.</span>
        </div>
      </div>

      <article className={s.text}>
        <p className="label">
          Statement <span aria-hidden>{"//"}</span> {siteConfig.location}
        </p>
        <h1 className={`${s.title} display`}>
          We rebuild <span className={s.wide}>local legends.</span>
        </h1>
        <p className={s.lead}>
          We are a small creative studio rebuilding the internet&apos;s favorite local businesses, one website, hoodie and packaging drop at a
          time.
        </p>

        <ul className={s.list}>
          <li>
            Watch the process on TikTok, Instagram and YouTube.
            {socialsLive.length === 0 && <span className={s.soon}> Links coming soon.</span>}
          </li>
          <li>
            Vote on the current concept in <Link href="/active-jobs#vote">Exhibit Nº01</Link>.
          </li>
          <li>
            Want to work together? <Link href="/client-brief">Commission a redesign</Link>.
          </li>
        </ul>

        <h2 className={`${s.sub} label`}>Who is Milo</h2>
        <p>
          Milo is 19 and lives in Williamsburg. He notices the things most people walk past: an old sign above a deli, a faded menu, a
          hand-painted window. Each episode he picks one local business and imagines how it could look today, without losing what makes it
          special.
        </p>
        <p>Green sweater, cream beanie, a small blue tag on his bag. If you see him on your block, he&apos;s probably taking notes.</p>

        <h2 className={`${s.sub} label`}>The palette is Milo</h2>
        <ul className={s.palette}>
          {studioPalette.map((c) => (
            <li key={c.hex}>
              <span className={s.swatch} style={{ background: c.hex }} aria-hidden />
              <span className={s.swatchName}>{c.name}</span>
              <span className={s.swatchFrom}>{c.from}</span>
            </li>
          ))}
        </ul>

        <h2 className={`${s.sub} label`}>The fine print</h2>
        <p className={s.fine}>
          Episode concepts are independent and speculative unless we say a business is a client. We don&apos;t imply partnership or
          endorsement, and we don&apos;t publish claims about a business we haven&apos;t checked. Every painting on this site is in the public
          domain; credits are at the bottom of every page.
        </p>
      </article>
    </main>
  );
}
