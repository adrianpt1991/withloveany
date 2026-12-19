import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import { VALIDATION_ERRORS } from "./errors";

describe("VALIDATION_ERRORS", () => {
  // A code without a message also fails `pnpm typecheck`: the messages are
  // typed. messages.test.ts checks that Spanish has the same keys.
  it.each(VALIDATION_ERRORS)("has a message for %s", (code) => {
    expect(en.Studio.validation[code]).toMatch(/\S/);
  });
});
