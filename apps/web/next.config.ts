import { resolve } from "node:path";
import { config } from "dotenv";
import type { NextConfig } from "next";

// Load the monorepo root .env (DATABASE_URL, secrets) in addition to this app's .env.local.
config({ path: resolve(process.cwd(), "../../.env"), quiet: true });

// The query keys ProductGrid reads. A URL with any of them needs a per-request render;
// without them the prerendered page is served as is.
const FILTER_KEYS = ["gender", "size", "colour", "sort", "q", "page"];
const filterRewrites = ["/shop", "/c/:slug"].flatMap((source) =>
  FILTER_KEYS.map((key) => ({
    source,
    has: [{ type: "query" as const, key }],
    destination: `${source}/filter`,
  })),
);

const nextConfig: NextConfig = {
  rewrites: async () => ({ beforeFiles: filterRewrites, afterFiles: [], fallback: [] }),
  transpilePackages: ["@feeror/ui", "@feeror/core", "@feeror/db", "@feeror/auth"],
  cacheComponents: true,
  partialPrefetching: true,
  // Images are resized by their own CDN (Unsplash/Cloudinary) through a custom loader,
  // so they never use Vercel Image Optimization or its free-plan quota.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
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
