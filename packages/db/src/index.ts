import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "./schema/index.ts";

// The WebSocket driver supports interactive transactions (needed for checkout stock reservation).
if (typeof WebSocket === "undefined") neonConfig.webSocketConstructor = ws;

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return drizzle({ client: new Pool({ connectionString: url }), schema, casing: "snake_case" });
}

type Db = ReturnType<typeof createDb>;
const globalForDb = globalThis as unknown as { __ferrorDb?: Db };

/** Lazily created so builds without DATABASE_URL don't crash at import time. */
export const db: Db = new Proxy({} as Db, {
  get(_t, prop) {
    globalForDb.__ferrorDb ??= createDb();
    const value = Reflect.get(globalForDb.__ferrorDb, prop);
    return typeof value === "function" ? value.bind(globalForDb.__ferrorDb) : value;
  },
});

export { schema };
export type Database = Db;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export * from "drizzle-orm";
