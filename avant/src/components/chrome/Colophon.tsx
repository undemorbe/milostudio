import Link from "next/link";
import { artworks } from "@/data/art";
import { siteConfig } from "@/data/site-config";
import { commonsPageUrl } from "@/lib/wikimedia";
import s from "./Colophon.module.css";

const FOOTER_LINKS = [
  { href: "/#redesign", label: "Redesign" },
  { href: "/#build", label: "From scratch" },
  { href: "/#app", label: "Apps" },
  { href: "/#work", label: "Examples" },
  { href: "/active-jobs", label: "Episode 01" },
  { href: "/readme", label: "Studio" },
  { href: "/client-brief", label: "Start a project" },
  { href: "/archive", label: "0,10", title: "Archive. Locked." },
];

/** Footer as a catalogue colophon: who made it, where to find us, and where every picture came from. */
export function Colophon() {
  return (
    <footer className={s.foot}>
      <div className={s.top}>
        <p className={`${s.mark} display`}>
          Milo
          <br />
          Visual
          <br />
          Lab
        </p>
        <div className={s.facts}>
          <p className="label">{siteConfig.location}</p>
          <p className="label">
            <span className={s.dot} aria-hidden /> {siteConfig.availability}
          </p>
          <nav aria-label="Social and contact" className={s.socials}>
            <ul>
              {siteConfig.socials.map((so) =>
                so.href ? (
                  <li key={so.id}>
                    <a
                      className="label"
                      href={so.href}
                      target={so.id === "email" ? undefined : "_blank"}
                      rel={so.id === "email" ? undefined : "noopener noreferrer"}
                    >
                      {so.label}
                    </a>
                  </li>
                ) : (
                  <li key={so.id} className="label" title={`${so.label} link not configured yet (src/data/site-config.ts)`}>
                    {so.label} <span className={s.soon}>soon</span>
                  </li>
                ),
              )}
            </ul>
          </nav>
        </div>
      </div>

      <nav aria-label="Footer" className={s.sitemap}>
        <ul>
          {FOOTER_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="label" title={l.title}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="credits-title" className={s.credits}>
        <h2 id="credits-title" className="label">
          Picture credits
        </h2>
        <ol>
          {artworks.map((a, i) => (
            <li key={a.id}>
              <span className={s.num}>Fig. {i + 1}</span>
              <span>
                {a.artist}, <i className="caption">{a.title}</i>, {a.date}. {a.collection}.{" "}
                <a href={commonsPageUrl(a.file)} target="_blank" rel="noopener noreferrer">
                  Public domain, via Wikimedia Commons
                </a>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <p className={`${s.fine} label`}>Concepts are independent and unaffiliated unless stated. No museum endorses this site.</p>
    </footer>
  );
}
