import { describe, expect, it, vi } from "vitest";
import { getDatabaseUrl, getNeonDevEndpointId, getSiteUrl } from "./env";

// A connection string carries a password, so errors must name the variable
// but never repeat its value.
const PASSWORD = "fake-password";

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

describe("getSiteUrl", () => {
  it("returns the origin, without a path or trailing slash", () => {
    vi.stubEnv("SITE_URL", "https://example.com/some/path/");

    expect(getSiteUrl()).toBe("https://example.com");
  });

  it("only accepts http and https", () => {
    vi.stubEnv("SITE_URL", "ftp://example.com");

    expect(() => getSiteUrl()).toThrow(
      "Environment variable SITE_URL must use http:// or https://.",
    );
  });
});

describe("getDatabaseUrl", () => {
  it("returns a Postgres URL unchanged", () => {
    const url = `postgresql://app:${PASSWORD}@ep-dev-123456-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=verify-full`;
    vi.stubEnv("DATABASE_URL", url);

    expect(getDatabaseUrl()).toBe(url);
  });

  it("asks for the variable when it is missing or empty", () => {
    vi.stubEnv("DATABASE_URL", undefined);
    expect(() => getDatabaseUrl()).toThrow("Missing environment variable DATABASE_URL.");

    vi.stubEnv("DATABASE_URL", "");
    expect(() => getDatabaseUrl()).toThrow("Missing environment variable DATABASE_URL.");
  });

  it("rejects a value that is not a URL, without repeating it", () => {
    // The protocol is missing.
    vi.stubEnv(
      "DATABASE_URL",
      `ep-dev-123456.eu-central-1.aws.neon.tech/neondb?password=${PASSWORD}`,
    );

    const error = errorFrom(() => getDatabaseUrl());
    expect(error.message).toBe("Environment variable DATABASE_URL is not a valid URL.");
    // The TypeError thrown by new URL() holds the value, so it must not be
    // attached as the cause: Node prints the cause along with the error.
    expect(error.cause).toBeUndefined();
  });

  it("rejects another protocol, without repeating the value", () => {
    vi.stubEnv("DATABASE_URL", `mysql://app:${PASSWORD}@localhost/withloveany`);

    const error = errorFrom(() => getDatabaseUrl());
    expect(error.message).toBe(
      "Environment variable DATABASE_URL must use postgres:// or postgresql://.",
    );
  });
});

describe("getNeonDevEndpointId", () => {
  it("accepts a Neon endpoint ID", () => {
    vi.stubEnv("NEON_DEV_ENDPOINT_ID", "ep-dev-123456");

    expect(getNeonDevEndpointId()).toBe("ep-dev-123456");
  });

  it("rejects anything else", () => {
    vi.stubEnv("NEON_DEV_ENDPOINT_ID", "development");

    expect(() => getNeonDevEndpointId()).toThrow(
      'Environment variable NEON_DEV_ENDPOINT_ID must look like "ep-…".',
    );
  });
});
