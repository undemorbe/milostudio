import path from "node:path";
import type { NextConfig } from "next";

// Static export for the shared GitHub Pages domain: set PAGES_EXPORT=1 (see scripts/build-pages.sh).
const pagesExport = process.env.PAGES_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The fork has no node_modules of its own: packages resolve from the main project one level up.
  turbopack: { root: path.join(__dirname, "..") },
  ...(pagesExport && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
