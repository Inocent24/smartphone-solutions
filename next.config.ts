import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PRD: static build for Cloudflare Pages
  output: "export",
  images: { unoptimized: true },
  // cacheComponents / partial prefetching need a server and cannot be combined with output: 'export'
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
