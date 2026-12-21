import { DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";
import { describe, expect, it } from "vitest";
import { isForeignKeyViolation, isUniqueViolation } from "./errors";
import { POST_SLUG_UNIQUE } from "./schema";

// The error the pg driver raises, as Postgres reports it. Built by hand: the
// tests do not connect to a database.
function databaseError(code: string, constraint?: string): DatabaseError {
  const error = new DatabaseError("duplicate key value violates unique constraint", 0, "error");
  error.code = code;
  error.constraint = constraint;
  return error;
}

// What Drizzle throws: the driver's error, wrapped with the query.
function queryError(cause: Error): DrizzleQueryError {
  return new DrizzleQueryError('update "post_translations" set "slug" = $1', ["taken"], cause);
}

describe("isUniqueViolation", () => {
  it("recognizes a repeated slug", () => {
    const error = queryError(databaseError("23505", POST_SLUG_UNIQUE));
    expect(isUniqueViolation(error, POST_SLUG_UNIQUE)).toBe(true);
  });

  it("tells one unique constraint from another", () => {
    const error = queryError(databaseError("23505", "post_translations_pkey"));
    expect(isUniqueViolation(error, POST_SLUG_UNIQUE)).toBe(false);
  });

  it("ignores other database errors on the same constraint", () => {
    // 23514: check_violation.
    const error = queryError(databaseError("23514", POST_SLUG_UNIQUE));
    expect(isUniqueViolation(error, POST_SLUG_UNIQUE)).toBe(false);
  });

  it("ignores a query that failed for another reason", () => {
    const error = queryError(new Error("Connection terminated unexpectedly"));
    expect(isUniqueViolation(error, POST_SLUG_UNIQUE)).toBe(false);
  });

  it("recognizes the driver's error when Drizzle did not wrap it", () => {
    expect(isUniqueViolation(databaseError("23505", POST_SLUG_UNIQUE), POST_SLUG_UNIQUE)).toBe(
      true,
    );
  });

  it.each([null, undefined, "23505", { code: "23505", constraint: POST_SLUG_UNIQUE }])(
    "ignores %j, which is not an error",
    (value) => {
      expect(isUniqueViolation(value, POST_SLUG_UNIQUE)).toBe(false);
    },
  );
});

describe("isForeignKeyViolation", () => {
  it("recognizes a write that a foreign key refused", () => {
    const error = queryError(databaseError("23503", "posts_cover_media_id_media_id_fk"));
    expect(isForeignKeyViolation(error)).toBe(true);
  });

  it("recognizes a delete that an ON DELETE RESTRICT key refused", () => {
    // 23001: restrict_violation, what Postgres raises when deleting a room
    // that post_rooms still points to.
    const error = queryError(databaseError("23001", "post_rooms_room_id_rooms_id_fk"));
    expect(isForeignKeyViolation(error)).toBe(true);
  });

  it("recognizes the driver's error when Drizzle did not wrap it", () => {
    expect(isForeignKeyViolation(databaseError("23503"))).toBe(true);
  });

  it("ignores other database errors", () => {
    expect(isForeignKeyViolation(queryError(databaseError("23505", POST_SLUG_UNIQUE)))).toBe(false);
  });

  it.each([null, undefined, "23503", { code: "23503" }, new Error("23503")])(
    "ignores %j, which is not a database error",
    (value) => {
      expect(isForeignKeyViolation(value)).toBe(false);
    },
  );
});
