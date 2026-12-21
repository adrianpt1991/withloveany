import { describe, expect, it } from "vitest";
import { FLASHES, toFlash } from "./flash";

describe("toFlash", () => {
  it.each(FLASHES)("reads the notice %j", (flash) => {
    expect(toFlash(flash)).toBe(flash);
  });

  it.each([undefined, "", "postdeleted", "<script>"])("ignores %j", (value) => {
    expect(toFlash(value)).toBeNull();
  });
});
