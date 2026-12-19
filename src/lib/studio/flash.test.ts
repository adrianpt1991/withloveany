import { describe, expect, it } from "vitest";
import { toFlash } from "./flash";

describe("toFlash", () => {
  it("reads a known notice", () => {
    expect(toFlash("postDeleted")).toBe("postDeleted");
  });

  it.each([undefined, "", "postdeleted", "<script>"])("ignores %j", (value) => {
    expect(toFlash(value)).toBeNull();
  });
});
