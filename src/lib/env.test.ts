import { describe, expect, it, vi } from "vitest";
import {
  assertNewsletterEnv,
  getAdminEmails,
  getBetterAuthSecret,
  getBlobReadWriteToken,
  getButtondownApiKey,
  getCronSecret,
  getDatabaseUrl,
  getGoogleClientId,
  getGoogleClientSecret,
  getNeonDevEndpointId,
  getSiteUrl,
  getTurnstileSecretKey,
  getTurnstileSiteKey,
} from "./env";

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

describe("getBetterAuthSecret", () => {
  it("returns a secret of 32 characters or more", () => {
    const secret = "a".repeat(32);
    vi.stubEnv("BETTER_AUTH_SECRET", secret);

    expect(getBetterAuthSecret()).toBe(secret);
  });

  it("rejects a shorter one, without repeating it", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", PASSWORD);

    const error = errorFrom(() => getBetterAuthSecret());
    expect(error.message).toContain(
      "Environment variable BETTER_AUTH_SECRET must be at least 32 characters long.",
    );
    expect(error.message).not.toContain(PASSWORD);
  });
});

describe("getCronSecret", () => {
  it("returns a secret of 32 characters or more", () => {
    const secret = "f".repeat(64);
    vi.stubEnv("CRON_SECRET", secret);

    expect(getCronSecret()).toBe(secret);
  });

  it("asks for the variable when it is missing", () => {
    vi.stubEnv("CRON_SECRET", undefined);

    expect(() => getCronSecret()).toThrow("Missing environment variable CRON_SECRET.");
  });

  it("rejects a shorter one, without repeating it", () => {
    vi.stubEnv("CRON_SECRET", PASSWORD);

    const error = errorFrom(() => getCronSecret());
    expect(error.message).toContain(
      "Environment variable CRON_SECRET must be at least 32 characters long.",
    );
    expect(error.message).not.toContain(PASSWORD);
  });
});

describe("getGoogleClientId", () => {
  it("returns a Google client ID", () => {
    const clientId = "123456-abc.apps.googleusercontent.com";
    vi.stubEnv("GOOGLE_CLIENT_ID", clientId);

    expect(getGoogleClientId()).toBe(clientId);
  });

  it("rejects anything else, such as the secret, without repeating it", () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", `GOCSPX-${PASSWORD}`);

    const error = errorFrom(() => getGoogleClientId());
    expect(error.message).toBe(
      'Environment variable GOOGLE_CLIENT_ID must end in ".apps.googleusercontent.com".',
    );
  });
});

describe("getGoogleClientSecret", () => {
  it("asks for the variable when it is missing", () => {
    vi.stubEnv("GOOGLE_CLIENT_SECRET", undefined);

    expect(() => getGoogleClientSecret()).toThrow(
      "Missing environment variable GOOGLE_CLIENT_SECRET.",
    );
  });
});

describe("getBlobReadWriteToken", () => {
  it("returns a read-write token", () => {
    const token = `vercel_blob_rw_abc123_${PASSWORD}`;
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", token);

    expect(getBlobReadWriteToken()).toBe(token);
  });

  it("asks for the variable when it is missing or empty", () => {
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", undefined);
    expect(() => getBlobReadWriteToken()).toThrow(
      "Missing environment variable BLOB_READ_WRITE_TOKEN.",
    );

    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    expect(() => getBlobReadWriteToken()).toThrow(
      "Missing environment variable BLOB_READ_WRITE_TOKEN.",
    );
  });

  it("rejects anything else, such as the store ID, without repeating it", () => {
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", `store_${PASSWORD}`);

    const error = errorFrom(() => getBlobReadWriteToken());
    expect(error.message).toContain(
      'Environment variable BLOB_READ_WRITE_TOKEN must start with "vercel_blob_rw_".',
    );
    expect(error.message).not.toContain(PASSWORD);
  });
});

describe("getButtondownApiKey", () => {
  it("returns the key", () => {
    vi.stubEnv("BUTTONDOWN_API_KEY", PASSWORD);

    expect(getButtondownApiKey()).toBe(PASSWORD);
  });

  it.each([undefined, "development", "preview"])(
    "is null when it is missing and VERCEL_ENV is %s",
    (environment) => {
      vi.stubEnv("VERCEL_ENV", environment);
      vi.stubEnv("BUTTONDOWN_API_KEY", "");

      expect(getButtondownApiKey()).toBeNull();
    },
  );

  it("is required in production", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("BUTTONDOWN_API_KEY", "");

    expect(() => getButtondownApiKey()).toThrow("Missing environment variable BUTTONDOWN_API_KEY.");
  });
});

describe.each([
  {
    name: "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
    read: getTurnstileSiteKey,
    testKey: "1x00000000000000000000AA",
  },
  {
    name: "TURNSTILE_SECRET_KEY",
    read: getTurnstileSecretKey,
    testKey: "1x0000000000000000000000000000000AA",
  },
])("$name", ({ name, read, testKey }) => {
  it("returns the key", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(name, `0x4AAA${PASSWORD}`);

    expect(read()).toBe(`0x4AAA${PASSWORD}`);
  });

  it("becomes Cloudflare's test key when it is missing outside production", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv(name, "");

    expect(read()).toBe(testKey);
  });

  it("is required in production", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(name, "");

    expect(() => read()).toThrow(`Missing environment variable ${name}.`);
  });

  it("rejects a test key in production", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(name, testKey);

    expect(() => read()).toThrow(`Environment variable ${name} is a Turnstile test key.`);
  });
});

describe("assertNewsletterEnv", () => {
  const VARIABLES = {
    BUTTONDOWN_API_KEY: PASSWORD,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: `0x4AAA${PASSWORD}`,
    TURNSTILE_SECRET_KEY: `0x4AAA${PASSWORD}`,
  };

  it("passes in production with the three variables", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    for (const [name, value] of Object.entries(VARIABLES)) {
      vi.stubEnv(name, value);
    }

    expect(() => assertNewsletterEnv()).not.toThrow();
  });

  it.each(Object.keys(VARIABLES))("fails in production without %s", (missing) => {
    vi.stubEnv("VERCEL_ENV", "production");
    for (const [name, value] of Object.entries(VARIABLES)) {
      vi.stubEnv(name, name === missing ? "" : value);
    }

    expect(() => assertNewsletterEnv()).toThrow(`Missing environment variable ${missing}.`);
  });
});

describe("getAdminEmails", () => {
  it("returns the emails trimmed, in lowercase and without empty items", () => {
    vi.stubEnv("ADMIN_EMAILS", " Any@Example.com, ,dev@example.com, ");

    expect(getAdminEmails()).toEqual(["any@example.com", "dev@example.com"]);
  });

  it("asks for at least one email", () => {
    vi.stubEnv("ADMIN_EMAILS", " , ");

    expect(() => getAdminEmails()).toThrow(
      "Environment variable ADMIN_EMAILS must list at least one email address.",
    );
  });

  it("rejects an item that is not an email, without repeating the list", () => {
    vi.stubEnv("ADMIN_EMAILS", "any@example.com; private-person@example.com");

    const error = errorFrom(() => getAdminEmails());
    expect(error.message).toBe(
      "Environment variable ADMIN_EMAILS must be a comma-separated list of email addresses.",
    );
  });
});
