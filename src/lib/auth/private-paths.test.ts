import { describe, expect, it } from "vitest";
import { isAccountPath, isPreviewPath, isStudioPath } from "./private-paths";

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

describe("isPreviewPath", () => {
  it("matches an article's preview in every language", () => {
    expect(isPreviewPath("/preview/6c1fe166-bdc8-4392-984f-6e41a35fb1d6")).toBe(true);
    expect(isPreviewPath("/es/preview/6c1fe166-bdc8-4392-984f-6e41a35fb1d6")).toBe(true);
    expect(isPreviewPath("/en/preview/x")).toBe(true);
    expect(isPreviewPath("/preview")).toBe(true);
  });

  it("does not match paths that only look like it", () => {
    expect(isPreviewPath("/previews")).toBe(false);
    expect(isPreviewPath("/journal/preview")).toBe(false);
    expect(isPreviewPath("/es/journal/preview")).toBe(false);
    expect(isPreviewPath("/")).toBe(false);
  });
});
