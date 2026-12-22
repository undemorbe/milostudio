"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { activeSection } from "@/lib/scroll-spy";
import s from "./Masthead.module.css";

type NavLink = {
  href: string;
  label: string;
  /** Label on narrow screens; null hides the link there (the home page sections are one scroll away). */
  short: string | null;
  /** Another path that counts as "here"; ending in a slash, everything under it does. */
  match?: string;
  cta?: boolean;
};

const LINKS: NavLink[] = [
  { href: "/#redesign", label: "Redesign", short: null },
  { href: "/#build", label: "From scratch", short: null },
  { href: "/#app", label: "Apps", short: null },
  { href: "/#work", label: "Examples", short: "Work", match: "/work/" },
  { href: "/#series", label: "The series", short: "Series", match: "/active-jobs" },
  { href: "/readme", label: "Studio", short: "Studio" },
  { href: "/client-brief", label: "Start a project", short: "Start", cta: true },
];

const SECTION_IDS = LINKS.filter((l) => l.href.startsWith("/#")).map((l) => l.href.slice(2));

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
export function Masthead() {
  const pathname = usePathname();
  const section = useCurrentSection(pathname === "/");
  const currentFor = (l: NavLink) => {
    if (isHere(pathname, l)) return "page";
    return section !== null && l.href === `/#${section}` ? "true" : undefined;
  };
  return (
    <header className={s.bar}>
      <Link href="/" className={`${s.mark} display`} aria-current={pathname === "/" ? "page" : undefined}>
        Milo Visual Lab
      </Link>
      <nav aria-label="Main">
        <ul className={s.links}>
          {LINKS.map((l) => (
            <li key={l.href} className={l.short === null ? s.wideOnly : undefined}>
              <Link
                href={l.href}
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
        </ul>
      </nav>
    </header>
  );
}
