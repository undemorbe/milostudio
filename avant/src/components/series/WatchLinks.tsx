import { siteConfig } from "@/data/site-config";
import { fill } from "@/i18n/text";
import type { Ui } from "@/i18n/types";
import s from "./WatchLinks.module.css";

const PLATFORMS = ["tiktok", "instagram", "youtube"] as const;

/** Where the series airs. Unconfigured accounts show as "soon" rather than a guessed URL. */
export function WatchLinks({ ui, className }: { ui: Ui; className?: string }) {
  const links = siteConfig.socials.filter((so) => (PLATFORMS as readonly string[]).includes(so.id));
  return (
    <p className={`${s.watch} label ${className ?? ""}`}>
      <span className={s.lead}>{ui.common.watchOn}</span>
      {links.map((so) =>
        so.href ? (
          <a key={so.id} href={so.href} target="_blank" rel="noopener noreferrer" className={s.link}>
            {so.label}
          </a>
        ) : (
          <span key={so.id} className={s.soon} title={fill(ui.footer.notConfigured, { name: so.label })}>
            {so.label} <em>{ui.footer.soon}</em>
          </span>
        ),
      )}
    </p>
  );
}
