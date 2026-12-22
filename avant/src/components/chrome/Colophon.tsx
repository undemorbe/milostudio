import Link from "next/link";
import { siteConfig } from "@/data/site-config";
import { localePath } from "@/i18n/config";
import type { Site } from "@/i18n/site";
import { fill } from "@/i18n/text";
import { commonsPageUrl } from "@/lib/wikimedia";
import { LanguageLinks } from "./LanguageLinks";
import s from "./Colophon.module.css";

const footerLinks = ({ ui: { nav, common, footer }, content }: Site) => [
  { href: "/#redesign", label: nav.redesign },
  { href: "/#build", label: nav.build },
  { href: "/#app", label: nav.app },
  { href: "/#work", label: nav.work },
  { href: "/active-jobs", label: fill(common.episode, { n: content.episode.number.replace("#", "") }) },
  { href: "/readme", label: nav.studio },
  { href: "/client-brief", label: nav.start },
  { href: "/archive", label: "0,10", title: footer.archiveHint },
];

/** Footer as a catalogue colophon: who made it, where to find us, and where every picture came from. */
export function Colophon({ site }: { site: Site }) {
  const { locale, ui, content } = site;
  const { footer, nav } = ui;
  const socials = siteConfig.socials.map((so) => (so.id === "email" ? { ...so, label: footer.email } : so));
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
          <p className="label">{footer.location}</p>
          <p className="label">
            <span className={s.dot} aria-hidden /> {footer.availability}
          </p>
          <nav aria-label={footer.social} className={s.socials}>
            <ul>
              {socials.map((so) =>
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
                  <li key={so.id} className="label" title={fill(footer.notConfigured, { name: so.label })}>
                    {so.label} <span className={s.soon}>{footer.soon}</span>
                  </li>
                ),
              )}
            </ul>
          </nav>
        </div>
      </div>

      <nav aria-label={footer.label} className={s.sitemap}>
        <ul>
          {footerLinks(site).map((l) => (
            <li key={l.href}>
              <Link href={localePath(locale, l.href)} className="label" title={l.title}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label={nav.language} className={s.languages}>
        <LanguageLinks locale={locale} />
      </nav>

      <section aria-labelledby="credits-title" className={s.credits}>
        <h2 id="credits-title" className="label">
          {footer.credits}
        </h2>
        <ol>
          {content.artworks.map((a, i) => (
            <li key={a.id}>
              <span className={s.num}>{fill(footer.figure, { n: i + 1 })}</span>
              <span>
                {a.artist}, <i className="caption">{a.title}</i>, {a.date}. {a.collection}.{" "}
                <a href={commonsPageUrl(a.file)} target="_blank" rel="noopener noreferrer">
                  {footer.commons}
                </a>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <p className={`${s.fine} label`}>{footer.fine}</p>
    </footer>
  );
}
