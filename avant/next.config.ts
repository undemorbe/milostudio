import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The fork has no node_modules of its own: packages resolve from the main project one level up.
  turbopack: { root: path.join(__dirname, "..") },
};

export default nextConfig;
