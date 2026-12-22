import { splitLocale } from "@/i18n/config";

const CAMPAIGN_PAGES = new Set(["/active-jobs", "/client-brief", "/archive", "/readme"]);

const withoutTrailingSlash = (path: string) => path.replace(/\/+$/, "") || "/";

/**
 * Campaign links may use uppercase or underscore variants (/ACTIVE_JOBS, /Client-Brief).
 * The language prefix is matched the same way (/RU/README).
 * Returns the canonical lowercase, hyphenated route to redirect to, or null when there's nothing to do.
 */
export function campaignRedirect(pathname: string): string | null {
  const path = withoutTrailingSlash(pathname);
  const canonical = path.toLowerCase().replace(/_/g, "-");
  return canonical !== path && CAMPAIGN_PAGES.has(splitLocale(canonical).path) ? canonical : null;
}
