import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getDatabaseUrl } from "@/lib/env";
import * as schema from "./schema";

// One pool per server instance, created the first time this module loads.
// With Fluid compute, concurrent requests on the same instance share its
// connections. Idle connections close after 10 seconds (the pg default).
const pool = new Pool({ connectionString: getDatabaseUrl() });

// On Vercel, keeps the function alive until idle connections close, so they
// are not left open while the instance is suspended. Elsewhere it does nothing.
attachDatabasePool(pool);

export const db = drizzle({ client: pool, schema });

// The `tx` that db.transaction() passes to its callback. It runs queries as
// `db` does, all on the same connection, inside the transaction.
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
