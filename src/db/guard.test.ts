import { beforeEach, describe, expect, it, vi } from "vitest";
import { assertDevelopmentDatabase } from "./guard";

// Fake connection strings. The guard reads the endpoint ID from the first
// label of the host, with or without the -pooler suffix.
const DEV_ENDPOINT = "ep-dev-123456";
const PASSWORD = "fake-password";
const HOST_SUFFIX = "eu-central-1.aws.neon.tech/neondb?sslmode=verify-full";
const devDirect = `postgresql://app:${PASSWORD}@${DEV_ENDPOINT}.${HOST_SUFFIX}`;
const devPooled = `postgresql://app:${PASSWORD}@${DEV_ENDPOINT}-pooler.${HOST_SUFFIX}`;
const production = `postgresql://app:${PASSWORD}@ep-prod-654321-pooler.${HOST_SUFFIX}`;

// The error a call throws, to look at more than its message.
function errorFrom(run: () => unknown): Error {
  try {
    run();
  } catch (error) {
    if (error instanceof Error) {
      return error;
    }
    throw error;
  }
  throw new Error("Expected the call to throw.");
}

beforeEach(() => {
  vi.stubEnv("NEON_DEV_ENDPOINT_ID", DEV_ENDPOINT);
  // In case the shell running the tests has it set.
  vi.stubEnv("ALLOW_NON_DEV_DATABASE", undefined);
});

describe("assertDevelopmentDatabase", () => {
  it("accepts the development branch, direct or pooled", () => {
    expect(() => assertDevelopmentDatabase(devDirect)).not.toThrow();
    expect(() => assertDevelopmentDatabase(devPooled)).not.toThrow();
  });

  it("refuses any other endpoint, naming it but never the connection string", () => {
    const error = errorFrom(() => assertDevelopmentDatabase(production));

    expect(error.message).toContain(
      "Database endpoint ep-prod-654321 is not the development branch",
    );
    expect(error.message).not.toContain(PASSWORD);
    expect(error.message).not.toContain("postgresql://");
  });

  it('lets another endpoint through with ALLOW_NON_DEV_DATABASE="true", and warns', () => {
    vi.stubEnv("ALLOW_NON_DEV_DATABASE", "true");
    // Replaces console.warn for this test, so the output stays clean.
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(() => assertDevelopmentDatabase(production)).not.toThrow();
    expect(warn).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("ep-prod-654321"));
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining(PASSWORD));
  });

  it('takes only the exact value "true" as confirmation', () => {
    vi.stubEnv("ALLOW_NON_DEV_DATABASE", "1");

    expect(() => assertDevelopmentDatabase(production)).toThrow("is not the development branch");
  });

  it("refuses every database when NEON_DEV_ENDPOINT_ID is missing", () => {
    vi.stubEnv("NEON_DEV_ENDPOINT_ID", undefined);

    expect(() => assertDevelopmentDatabase(devDirect)).toThrow(
      "Missing environment variable NEON_DEV_ENDPOINT_ID.",
    );
  });
});
