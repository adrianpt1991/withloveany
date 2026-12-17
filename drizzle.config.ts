import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";
import { assertDevelopmentDatabase } from "./src/db/guard";
import { getDatabaseUrlUnpooled } from "./src/lib/env";

// drizzle-kit runs outside Next.js: load .env.local the same way Next does.
// Variables already set in the shell take precedence.
loadEnvConfig(process.cwd());

// Migrations use the direct connection, as Neon recommends for schema changes.
const url = getDatabaseUrlUnpooled();

// Every command goes through the guard, even `generate`, which does not
// connect: when in doubt, stop.
assertDevelopmentDatabase(url);

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema",
  out: "./drizzle",
  dbCredentials: { url },
});
