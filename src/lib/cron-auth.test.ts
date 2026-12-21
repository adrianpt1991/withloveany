import { describe, expect, it } from "vitest";
import { isAuthorizedCronRequest } from "./cron-auth";

const SECRET = "0123456789abcdef".repeat(4);

describe("isAuthorizedCronRequest", () => {
  it("accepts the secret, as Vercel Cron sends it", () => {
    expect(isAuthorizedCronRequest(`Bearer ${SECRET}`, SECRET)).toBe(true);
  });

  it.each([
    { problem: "no header", header: null },
    { problem: "an empty header", header: "" },
    { problem: "another secret", header: `Bearer ${"f".repeat(64)}` },
    { problem: "the secret without the scheme", header: SECRET },
    { problem: "another scheme", header: `Basic ${SECRET}` },
    { problem: "the scheme in lowercase", header: `bearer ${SECRET}` },
    { problem: "a shorter value", header: `Bearer ${SECRET.slice(1)}` },
    { problem: "a longer value", header: `Bearer ${SECRET}0` },
    { problem: "extra spaces", header: `Bearer  ${SECRET}` },
  ])("rejects $problem", ({ header }) => {
    expect(isAuthorizedCronRequest(header, SECRET)).toBe(false);
  });
});
