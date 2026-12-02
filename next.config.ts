import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep PGlite WASM assets and native pg outside the server bundle.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
};

export default nextConfig;
