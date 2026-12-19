import { describe, expect, it } from "vitest";
import { safeCallbackUrl } from "./callback-url";

describe("safeCallbackUrl", () => {
  it("keeps a path on this site, with its query", () => {
    expect(safeCallbackUrl("/journal/dried-hydrangeas")).toBe("/journal/dried-hydrangeas");
    expect(safeCallbackUrl("/es/journal?season=autumn")).toBe("/es/journal?season=autumn");
  });

  it("rejects URLs that lead to another site", () => {
    expect(safeCallbackUrl("https://evil.example")).toBe("/");
    expect(safeCallbackUrl("//evil.example")).toBe("/");
    expect(safeCallbackUrl("/\\evil.example")).toBe("/");
    expect(safeCallbackUrl("/\t/evil.example")).toBe("/");
    expect(safeCallbackUrl("javascript:alert(1)")).toBe("/");
  });

  it("rejects encoded slashes, which Better Auth refuses", () => {
    expect(safeCallbackUrl("/%2F%2Fevil.example")).toBe("/");
  });

  it("falls back to the home page without a single value", () => {
    expect(safeCallbackUrl(undefined)).toBe("/");
    expect(safeCallbackUrl(["/journal", "/about"])).toBe("/");
    expect(safeCallbackUrl("")).toBe("/");
  });

  it("does not return to the sign-in page or the auth endpoints", () => {
    expect(safeCallbackUrl("/sign-in")).toBe("/");
    expect(safeCallbackUrl("/es/sign-in")).toBe("/");
    expect(safeCallbackUrl("/api/auth/sign-out")).toBe("/");
    // The parser resolves "..", so this is /api/auth/sign-out as well.
    expect(safeCallbackUrl("/journal/../api/auth/sign-out")).toBe("/");
  });
});
