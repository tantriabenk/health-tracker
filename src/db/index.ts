import path from "path";
import { PGlite } from "@electric-sql/pglite";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle as drizzleNodePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { Pool } from "pg";
import * as schema from "./schema";

export type AppDatabase = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  __healthTrackerDb?: AppDatabase;
  __healthTrackerPglite?: PGlite;
  __healthTrackerPool?: Pool;
};

function createDatabaseClient(): AppDatabase {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (databaseUrl) {
    const pool =
      globalForDb.__healthTrackerPool ??
      new Pool({
        connectionString: databaseUrl,
        max: 5,
      });

    if (process.env.VERCEL) {
      attachDatabasePool(pool);
    }

    globalForDb.__healthTrackerPool = pool;
    return drizzleNodePg(pool, { schema });
  }

  // Persist local PGlite storage outside src/ and guard singleton across HMR.
  const dataDir = path.join(process.cwd(), ".local-db");
  const client = globalForDb.__healthTrackerPglite ?? new PGlite(dataDir);
  globalForDb.__healthTrackerPglite = client;

  return drizzlePglite(client, { schema }) as unknown as AppDatabase;
}

function getDb(): AppDatabase {
  if (!globalForDb.__healthTrackerDb) {
    globalForDb.__healthTrackerDb = createDatabaseClient();
  }
  return globalForDb.__healthTrackerDb;
}

// Lazily initialize on first query so Next.js build workers never open PGlite locks.
export const db: AppDatabase = new Proxy({} as AppDatabase, {
  get(_target, prop, receiver) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
