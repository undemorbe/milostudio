import path from "node:path";
import type { NextConfig } from "next";

// Static export for GitHub Pages: scripts/build-pages.sh sets PAGES_EXPORT=1 and the base path.
const pagesExport = process.env.PAGES_EXPORT === "1";
// Sub-path this site is served from (e.g. "/milostudio/v1"). lib/base-path.ts reads the same
// variable to prefix files from public/, which Next does not do for next/image string src.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Each language tree has its own root layout, so no layout is left for a shared 404: app/global-not-found.tsx stands alone.
  experimental: { globalNotFound: true },
  // The fork has no node_modules of its own: packages resolve from the main project one level up.
  turbopack: { root: path.join(__dirname, "..") },
  ...(basePath && { basePath }),
  ...(pagesExport && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
