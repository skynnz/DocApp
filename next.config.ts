import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: [
    "@node-rs/argon2",
    "pagedjs",
    "playwright",
    "playwright-core",
    "postgres",
    "sharp",
  ],
  // Playwright y sus archivos de runtime se copian completos al standalone
  // en scripts/prepare-standalone.mjs. Next no incluye browsers.json ni
  // todos los assets de Playwright con el tracing normal de pnpm.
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
