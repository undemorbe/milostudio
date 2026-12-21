"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./Masthead.module.css";

type NavLink = {
  href: string;
  label: string;
  /** Label on narrow screens; null hides the link there (the home page sections are one scroll away). */
  short: string | null;
  /** Other paths that count as "here". */
  match?: string;
  cta?: boolean;
};

const LINKS: NavLink[] = [
  { href: "/#redesign", label: "Redesign", short: null },
  { href: "/#build", label: "From scratch", short: null },
  { href: "/#series", label: "The series", short: "Series", match: "/active-jobs" },
  { href: "/readme", label: "Studio", short: "Studio" },
  { href: "/client-brief", label: "Start a project", short: "Start", cta: true },
];

/** Inverts whatever it floats over (mix-blend-mode: difference), so it never needs its own background. */
export function Masthead() {
  const pathname = usePathname();
  return (
    <header className={s.bar}>
      <Link href="/" className={`${s.mark} display`} aria-current={pathname === "/" ? "page" : undefined}>
        Milo <span className={s.wide}>Visual</span> Lab
      </Link>
      <nav aria-label="Main">
        <ul className={s.links}>
          {LINKS.map((l) => (
            <li key={l.href} className={l.short === null ? s.wideOnly : undefined}>
              <Link
                href={l.href}
                className={`${s.link} ${l.cta ? s.cta : ""} label`}
                aria-current={pathname === l.href || pathname === l.match ? "page" : undefined}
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
