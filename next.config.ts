import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages. The site is served from
 * https://groundcat28.github.io/personal-website, so production builds in CI
 * set PAGES_BASE_PATH=/personal-website. Locally it stays at the root.
 */
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // GitHub Pages serves /lab/ as /lab/index.html
  trailingSlash: true,
  // no image-optimisation server on a static host
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // the dev badge sat on top of the footer; build/runtime errors still show
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
