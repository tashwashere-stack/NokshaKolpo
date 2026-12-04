import type { NextConfig } from "next";

/**
 * Round 1 rule (Rulebook §3.2 / §5.3): static frontend mockup only.
 * `output: "export"` guarantees no server code, API routes or backend logic ship.
 */
const basePath = process.env.PAGES_BASE_PATH || undefined; // e.g. "/nokshakolpo" for GitHub Pages project sites

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
