import { DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";

// Postgres' code for unique_violation: a write that would repeat a value a
// unique constraint does not allow twice.
// https://www.postgresql.org/docs/current/errcodes-appendix.html
const UNIQUE_VIOLATION = "23505";

// Whether a query failed because it broke the unique constraint called
// `constraint`, such as POST_SLUG_UNIQUE. The pg driver's error says which
// constraint failed. Drizzle wraps it in a DrizzleQueryError, with the SQL
// and its parameters, and keeps it as the `cause`; older versions threw it
// as it was, so both are recognized.
//
// No "server-only" import, as in src/lib/env.ts: the tests run it in Node.
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  return (
    cause instanceof DatabaseError &&
    cause.code === UNIQUE_VIOLATION &&
    cause.constraint === constraint
  );
}
