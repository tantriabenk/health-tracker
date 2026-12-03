import "dotenv/config";
import { config as loadEnv } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Keep explicit CLI env vars ahead of .env.local so Neon URLs can be passed inline.
loadEnv({ path: ".env.local", override: false });

// Migrations must use the direct (unpooled) URL on Neon when available.
const remoteUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const isRemotePostgres = Boolean(remoteUrl && remoteUrl.trim().length > 0);

export default defineConfig(
  isRemotePostgres
    ? {
        schema: "./src/db/schema.ts",
        out: "./drizzle",
        dialect: "postgresql",
        dbCredentials: {
          url: remoteUrl!,
        },
      }
    : {
        schema: "./src/db/schema.ts",
        out: "./drizzle",
        dialect: "postgresql",
        driver: "pglite",
        dbCredentials: {
          url: "./.local-db",
        },
      }
);
