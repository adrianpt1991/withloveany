import { describe, expect, it } from "vitest";
import { isAccountPath, isStudioPath } from "./private-paths";

describe("isStudioPath", () => {
  it("matches the studio and the paths under it", () => {
    expect(isStudioPath("/studio")).toBe(true);
    expect(isStudioPath("/studio/")).toBe(true);
    expect(isStudioPath("/studio/posts")).toBe(true);
  });

  it("does not match paths that only look like it", () => {
    expect(isStudioPath("/studios")).toBe(false);
    expect(isStudioPath("/es/studio")).toBe(false);
    expect(isStudioPath("/journal/studio")).toBe(false);
  });
});

describe("isAccountPath", () => {
  it("matches the account page in every language", () => {
    expect(isAccountPath("/account")).toBe(true);
    expect(isAccountPath("/es/account")).toBe(true);
    expect(isAccountPath("/en/account")).toBe(true);
    expect(isAccountPath("/es/account/saved")).toBe(true);
  });

  it("does not match paths that only look like it", () => {
    expect(isAccountPath("/accounts")).toBe(false);
    expect(isAccountPath("/es/accounting")).toBe(false);
    expect(isAccountPath("/journal/account")).toBe(false);
    expect(isAccountPath("/es")).toBe(false);
    expect(isAccountPath("/")).toBe(false);
  });
});
