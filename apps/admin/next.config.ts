import { resolve } from "node:path";
import { config } from "dotenv";
import type { NextConfig } from "next";

// Load the monorepo root .env (DATABASE_URL, secrets) in addition to this app's .env.local.
config({ path: resolve(process.cwd(), "../../.env"), quiet: true });

// The admin is fully dynamic and auth-gated, so Cache Components stays off here.
const nextConfig: NextConfig = {
  transpilePackages: ["@feeror/ui", "@feeror/core", "@feeror/db", "@feeror/auth"],
  // Admin thumbnails do not need optimisation; serve images as-is.
  images: {
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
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
