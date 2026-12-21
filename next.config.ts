import type { NextConfig } from "next";

// Static export for GitHub Pages: scripts/build-pages.sh sets PAGES_EXPORT=1 and the base path.
// This site is /v2 (standard style); the avant fork is /v1 (abstract style).
const pagesExport = process.env.PAGES_EXPORT === "1";
// Sub-path this site is served from, e.g. "/milostudio/v2" on a GitHub Pages project site.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(basePath && { basePath }),
  ...(pagesExport && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
