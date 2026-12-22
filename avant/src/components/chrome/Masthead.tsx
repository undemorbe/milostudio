"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { localePath, splitLocale, type Locale } from "@/i18n/config";
import type { Ui } from "@/i18n/types";
import { activeSection } from "@/lib/scroll-spy";
import { LanguageSelect } from "./LanguageSelect";
import s from "./Masthead.module.css";

type NavLink = {
  /** English address; the link itself goes to the page's language. */
  href: string;
  label: string;
  /** Label on narrow screens; null hides the link there (the home page sections are one scroll away). */
  short: string | null;
  /** Another path that counts as "here"; ending in a slash, everything under it does. */
  match?: string;
  cta?: boolean;
};

const navLinks = (nav: Ui["nav"]): NavLink[] => [
  { href: "/#redesign", label: nav.redesign, short: null },
  { href: "/#build", label: nav.build, short: null },
  { href: "/#app", label: nav.app, short: null },
  { href: "/#work", label: nav.work, short: nav.workShort, match: "/work/" },
  { href: "/#series", label: nav.series, short: nav.seriesShort, match: "/active-jobs" },
  { href: "/readme", label: nav.studio, short: nav.studioShort },
  { href: "/client-brief", label: nav.start, short: nav.startShort, cta: true },
];

const SECTION_IDS = ["redesign", "build", "app", "work", "series"];

function isHere(pathname: string, { href, match }: NavLink): boolean {
  return pathname === href || pathname === match || (match?.endsWith("/") === true && pathname.startsWith(match));
}

/** Share of the viewport height where a section counts as "being read". */
const READING_LINE = 0.4;

/** Id of the home page section in view, so the nav shows where you are while you scroll. */
function useCurrentSection(enabled: boolean): string | null {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter((el) => el !== null);
    const update = () => {
      const boxes = elements.map((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return { id: el.id, top, bottom };
      });
      setCurrent(activeSection(boxes, window.innerHeight * READING_LINE));
    };
    // The root is squeezed to a line, so this fires only when a section edge crosses it.
    const observer = new IntersectionObserver(update, { rootMargin: `-${READING_LINE * 100}% 0px -${(1 - READING_LINE) * 100}% 0px` });
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [enabled]);

  return enabled ? current : null;
}

/** Inverts whatever it floats over (mix-blend-mode: difference), so it never needs its own background. */
export function Masthead({ locale, nav }: { locale: Locale; nav: Ui["nav"] }) {
  const { path: pathname } = splitLocale(usePathname());
  const section = useCurrentSection(pathname === "/");
  const currentFor = (l: NavLink) => {
    if (isHere(pathname, l)) return "page";
    return section !== null && l.href === `/#${section}` ? "true" : undefined;
  };
  return (
    <header className={s.bar}>
      <Link href={localePath(locale, "/")} className={`${s.mark} display`} aria-current={pathname === "/" ? "page" : undefined}>
        Milo Visual Lab
      </Link>
      <nav aria-label={nav.main}>
        <ul className={s.links}>
          {navLinks(nav).map((l) => (
            <li key={l.href} className={l.short === null ? s.wideOnly : undefined}>
              <Link
                href={localePath(locale, l.href)}
                className={`${s.link} ${l.cta ? s.cta : ""} label`}
                aria-current={currentFor(l)}
              >
                <span className={l.short ? s.full : undefined}>{l.label}</span>
                {l.short && (
                  <span className={s.short} aria-hidden>
                    {l.short}
                  </span>
                )}
              </Link>
            </li>
          ))}
          <li>
            <LanguageSelect locale={locale} label={nav.language} />
          </li>
        </ul>
      </nav>
    </header>
  );
}
