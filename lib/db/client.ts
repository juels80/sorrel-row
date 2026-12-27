import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export function connect(connectionString: string) {
  const pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 10_000, allowExitOnIdle: true });
  // Without a listener, a dropped idle connection would crash the server. The pool replaces it by itself.
  pool.on("error", (error) => console.error("Database connection lost:", error.message));
  return drizzle(pool, { schema });
}

export type Database = ReturnType<typeof connect>;

// Kept on globalThis so saving a file in development doesn't open new connections each time.
const shared = globalThis as { sorrelRowDb?: Database };

export function getDb(url: string) {
  return (shared.sorrelRowDb ??= connect(url));
}
