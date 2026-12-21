/**
 * The sub-path the site is served from, e.g. "/milostudio/v1" on GitHub Pages, "" in dev.
 * next.config.ts uses the same variable as `basePath`; scripts/build-pages.sh sets it per build.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Prefixes a file from public/. Needed for next/image string `src` and plain URLs:
 * Next adds basePath to links and its own assets, not to these.
 */
export function withBasePath(path: string, base: string = BASE_PATH): string {
  if (!path.startsWith("/")) throw new Error(`withBasePath expects an absolute path, got "${path}"`);
  return `${base.replace(/\/+$/, "")}${path}`;
}
