import { siteConfig } from "@/data/site-config";

/**
 * Social + email dock. Unconfigured links render as inert "soon" labels,
 * never as dead buttons or invented accounts.
 */
export function Dock() {
  return (
    <footer data-dock className="relative z-10 border-t border-line bg-canvas/90">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="type-label text-muted">
          {siteConfig.name} · {siteConfig.location} · Concepts are independent and unaffiliated unless stated
        </p>
        <nav aria-label="Social and contact">
          <ul className="flex flex-wrap gap-2">
            {siteConfig.socials.map((s) =>
              s.href ? (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target={s.id === "email" ? undefined : "_blank"}
                    rel={s.id === "email" ? undefined : "noopener noreferrer"}
                    className="type-label flex h-11 items-center rounded-md border border-line-strong px-3 text-ink hover:border-winter"
                  >
                    {s.label}
                  </a>
                </li>
              ) : (
                <li key={s.id}>
                  <span
                    className="type-label flex h-11 items-center gap-2 rounded-md border border-dashed border-line px-3 text-muted"
                    title={`${s.label} link not configured yet (src/data/site-config.ts)`}
                  >
                    {s.label}
                    <span className="text-[9px] opacity-70">SOON</span>
                  </span>
                </li>
              ),
            )}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
