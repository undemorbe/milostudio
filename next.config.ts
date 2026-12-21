import type { NextConfig } from "next";

// Static export for the shared GitHub Pages domain: set PAGES_EXPORT=1 (see scripts/build-pages.sh).
// This site is served under /v2; the avant fork owns the domain root.
const pagesExport = process.env.PAGES_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(pagesExport && {
    output: "export",
    basePath: "/v2",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
