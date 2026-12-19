import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import { toValidationError, VALIDATION_ERRORS } from "./errors";

describe("VALIDATION_ERRORS", () => {
  // A code without a message also fails `pnpm typecheck`: the messages are
  // typed. messages.test.ts checks that Spanish has the same keys.
  it.each(VALIDATION_ERRORS)("has a message for %s", (code) => {
    expect(en.Studio.validation[code]).toMatch(/\S/);
  });
});

describe("toValidationError", () => {
  it.each(VALIDATION_ERRORS)("keeps the code %s", (code) => {
    expect(toValidationError(code)).toBe(code);
  });

  it("turns any other message into the generic code", () => {
    expect(toValidationError("Invalid input: expected string, received number")).toBe(
      "invalidOption",
    );
  });
});
