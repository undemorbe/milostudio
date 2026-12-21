"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./Masthead.module.css";

const LINKS = [
  { href: "/active-jobs", label: "Exhibit Nº01", short: "Nº01" },
  { href: "/client-brief", label: "Commission", short: "Commission" },
  { href: "/readme", label: "Statement", short: "Statement" },
  { href: "/archive", label: "0,10", short: "0,10", title: "Archive. Locked." },
] as const;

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
            <li key={l.href}>
              <Link
                href={l.href}
                className={`${s.link} label`}
                aria-current={pathname === l.href ? "page" : undefined}
                title={"title" in l ? l.title : undefined}
              >
                <span className={s.full}>{l.label}</span>
                <span className={s.short} aria-hidden>
                  {l.short}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
