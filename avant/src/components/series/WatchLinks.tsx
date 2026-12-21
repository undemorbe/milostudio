import { siteConfig } from "@/data/site-config";
import s from "./WatchLinks.module.css";

const PLATFORMS = ["tiktok", "instagram", "youtube"] as const;

/** Where the series airs. Unconfigured accounts show as "soon" rather than a guessed URL. */
export function WatchLinks({ className }: { className?: string }) {
  const links = siteConfig.socials.filter((so) => (PLATFORMS as readonly string[]).includes(so.id));
  return (
    <p className={`${s.watch} label ${className ?? ""}`}>
      <span className={s.lead}>Watch on</span>
      {links.map((so) =>
        so.href ? (
          <a key={so.id} href={so.href} target="_blank" rel="noopener noreferrer" className={s.link}>
            {so.label}
          </a>
        ) : (
          <span key={so.id} className={s.soon} title={`${so.label} link not configured yet (src/data/site-config.ts)`}>
            {so.label} <em>soon</em>
          </span>
        ),
      )}
    </p>
  );
}
