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
  outputFileTracingIncludes: {
    "/api/projects/[id]/export/pdf": [
      "./node_modules/playwright-core/browsers.json",
    ],
  },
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
