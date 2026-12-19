import { describe, expect, it } from "vitest";
import { VALIDATION_ERRORS } from "./errors";
import { slugSchema } from "./slug";

// The code of the first error, the one the studio shows. Every code must
// have a translation, so it has to be one of VALIDATION_ERRORS.
function firstError(value: unknown) {
  const result = slugSchema.safeParse(value);
  const code = result.error?.issues[0]?.message;
  expect(VALIDATION_ERRORS).toContain(code);
  return code;
}

describe("slugSchema", () => {
  it.each(["abc", "a-b", "autumn-living-room", "salon-de-otono", "2026-autumn", "a".repeat(80)])(
    "accepts %j",
    (slug) => {
      expect(slugSchema.parse(slug)).toBe(slug);
    },
  );

  it.each(["", "ab"])("rejects %j as too short", (slug) => {
    expect(firstError(slug)).toBe("slugTooShort");
  });

  it("rejects 81 characters as too long", () => {
    expect(firstError("a".repeat(81))).toBe("slugTooLong");
  });

  it.each([
    "Autumn",
    "salón",
    "living room",
    "living_room",
    "autumn/room",
    "-autumn",
    "autumn-",
    "autumn--room",
    // Not trimmed: the URL would not be the one Any typed.
    " autumn",
    // A regex's $ in JavaScript does not match before a final line break.
    "autumn\n",
  ])("rejects %j as malformed", (slug) => {
    expect(firstError(slug)).toBe("slugFormat");
  });

  it.each([null, undefined, 42])("rejects %j, which is not text", (value) => {
    expect(firstError(value)).toBe("slugFormat");
  });
});
