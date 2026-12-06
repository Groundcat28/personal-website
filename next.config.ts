import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the dev badge sat on top of the footer; build/runtime errors still show
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
