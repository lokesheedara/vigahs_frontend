import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emit a minimal, self-contained server build for the Docker image.
  output: "standalone",
  // Pin the project root to this folder. Without it, Next walks up looking for
  // a lockfile and can pick a parent directory's stray package-lock.json, which
  // shifts module ids and nests the standalone output one level deeper.
  turbopack: { root: __dirname },
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
