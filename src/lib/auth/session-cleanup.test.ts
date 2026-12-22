import { describe, expect, it, vi } from "vitest";
import { sessionCutoff } from "./session-cleanup";

vi.mock("server-only", () => ({}));
// The real one connects to the database.
vi.mock("@/db", () => ({ db: {} }));

describe("sessionCutoff", () => {
  // The privacy policy promises 30 days.
  it("is 30 days before now", () => {
    expect(sessionCutoff(new Date("2026-12-22T05:00:00Z"))).toEqual(
      new Date("2026-11-22T05:00:00Z"),
    );
  });
});
