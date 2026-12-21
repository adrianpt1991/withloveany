import { DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";

// Postgres' code for unique_violation: a write that would repeat a value a
// unique constraint does not allow twice.
// https://www.postgresql.org/docs/current/errcodes-appendix.html
const UNIQUE_VIOLATION = "23505";

// The codes Postgres uses when a foreign key refuses a write: a row would
// point to a row that does not exist. foreign_key_violation for most, and
// restrict_violation when the key is ON DELETE RESTRICT and the write is a
// delete of a row still pointed to, such as a room that an article uses.
const FOREIGN_KEY_VIOLATIONS = ["23503", "23001"];

// Whether a query failed because it broke the unique constraint called
// `constraint`, such as POST_SLUG_UNIQUE. The pg driver's error says which
// constraint failed. Drizzle wraps it in a DrizzleQueryError, with the SQL
// and its parameters, and keeps it as the `cause`; older versions threw it
// as it was, so both are recognized.
//
// No "server-only" import, as in src/lib/env.ts: the tests run it in Node.
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  const cause = databaseErrorOf(error);
  return cause?.code === UNIQUE_VIOLATION && cause.constraint === constraint;
}

// Whether a query failed because a foreign key refused it, whichever. Unlike
// a unique constraint, the caller usually knows which keys its statement
// can break: deleting a taxonomy term, only the links of articles to it.
export function isForeignKeyViolation(error: unknown): boolean {
  const code = databaseErrorOf(error)?.code;
  return code !== undefined && FOREIGN_KEY_VIOLATIONS.includes(code);
}

// The pg driver's error, wrapped by Drizzle or not; null for anything else.
function databaseErrorOf(error: unknown): DatabaseError | null {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  return cause instanceof DatabaseError ? cause : null;
}
