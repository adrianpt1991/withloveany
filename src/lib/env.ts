// Server environment variables, read and checked in one place. The rest of
// the code calls these functions instead of reading process.env.
//
// No "server-only" import on purpose: drizzle-kit, the seed script and the
// tests run in plain Node, where that package throws. The values cannot leak
// anyway, because Next.js only bundles NEXT_PUBLIC_ variables for the browser.
//
// Error messages name the variable but never include its value, so a failing
// build or script cannot print a connection string or a secret.

// Public origin of the site, without a trailing slash, e.g.
// "https://withloveany.vercel.app". Pages are prerendered, so a missing or
// invalid value fails the build instead of publishing canonical URLs that
// point to the wrong host.
export function getSiteUrl(): string {
  return new URL(readUrl("SITE_URL", ["http:", "https:"])).origin;
}

// Pooled connection, for the app at runtime.
export function getDatabaseUrl(): string {
  return readUrl("DATABASE_URL", ["postgres:", "postgresql:"]);
}

// Direct connection, for migrations and scripts.
export function getDatabaseUrlUnpooled(): string {
  return readUrl("DATABASE_URL_UNPOOLED", ["postgres:", "postgresql:"]);
}

// Compute endpoint of the Neon "development" branch, e.g. "ep-cool-rain-123456".
// Only local scripts read it, to refuse to write to any other database.
export function getNeonDevEndpointId(): string {
  const value = readRequired("NEON_DEV_ENDPOINT_ID");
  if (!/^ep-[a-z0-9-]+$/.test(value)) {
    throw new Error('Environment variable NEON_DEV_ENDPOINT_ID must look like "ep-…".');
  }
  return value;
}

// Better Auth signs session cookies and encrypts OAuth tokens with it. Its
// documentation asks for at least 32 characters of high entropy.
export function getBetterAuthSecret(): string {
  const value = readRequired("BETTER_AUTH_SECRET");
  if (value.length < 32) {
    throw new Error(
      "Environment variable BETTER_AUTH_SECRET must be at least 32 characters long. " +
        "Generate one with: openssl rand -base64 32",
    );
  }
  return value;
}

// The OAuth client from Google Cloud Console. Every client ID ends in this
// suffix, so the check also catches an ID and secret pasted the wrong way round.
export function getGoogleClientId(): string {
  const value = readRequired("GOOGLE_CLIENT_ID");
  if (!value.endsWith(".apps.googleusercontent.com")) {
    throw new Error(
      'Environment variable GOOGLE_CLIENT_ID must end in ".apps.googleusercontent.com".',
    );
  }
  return value;
}

export function getGoogleClientSecret(): string {
  return readRequired("GOOGLE_CLIENT_SECRET");
}

// Read-write token of the Vercel Blob store that holds the image library, e.g.
// "vercel_blob_rw_<store id>_<secret>". Locally it belongs to the development
// store; on Vercel, to the production store, in Production only.
//
// Every Blob call passes it as the `token` option. The SDK prefers that option
// to any other credential (then OIDC, then this same variable), so the code
// behaves the same everywhere, and handleUpload only accepts this kind of
// token anyway. Read on use, not at build time: a build without it, such as a
// preview deployment, succeeds, and only an upload, head or delete fails.
export function getBlobReadWriteToken(): string {
  const value = readRequired("BLOB_READ_WRITE_TOKEN");
  if (!value.startsWith("vercel_blob_rw_")) {
    throw new Error(
      'Environment variable BLOB_READ_WRITE_TOKEN must start with "vercel_blob_rw_". ' +
        "Copy the read-write token of the store from Vercel → Storage.",
    );
  }
  return value;
}

// The password of the cron job that publishes scheduled articles. Vercel
// Cron sends it in every call, as "Authorization: Bearer <CRON_SECRET>", and
// the route refuses any request without it: otherwise anyone who found the
// URL could make it run. At least 32 characters, as BETTER_AUTH_SECRET. Read
// on use, so a build without it, such as a preview deployment, succeeds.
export function getCronSecret(): string {
  const value = readRequired("CRON_SECRET");
  if (value.length < 32) {
    throw new Error(
      "Environment variable CRON_SECRET must be at least 32 characters long. " +
        "Generate one with: openssl rand -hex 32",
    );
  }
  return value;
}

// Comma-separated emails that get the admin role when they sign in, e.g.
// "any@example.com, dev@example.com". Returned trimmed and in lowercase, to
// compare with the email Google returns.
export function getAdminEmails(): string[] {
  const emails = readRequired("ADMIN_EMAILS")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email !== "");

  // The values are personal data: the errors do not repeat them either.
  if (emails.length === 0) {
    throw new Error("Environment variable ADMIN_EMAILS must list at least one email address.");
  }
  if (!emails.every((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    throw new Error(
      "Environment variable ADMIN_EMAILS must be a comma-separated list of email addresses.",
    );
  }
  return emails;
}

function readRequired(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env.local and set it ` +
        "(on Vercel: Project Settings → Environment Variables).",
    );
  }
  return value;
}

// Returns the value unchanged once it parses as a URL with an allowed protocol.
function readUrl(name: string, allowedProtocols: string[]): string {
  const value = readRequired(name);

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    // A new error without `cause`: the original TypeError carries the value.
    throw new Error(`Environment variable ${name} is not a valid URL.`);
  }

  if (!allowedProtocols.includes(url.protocol)) {
    const protocols = allowedProtocols.map((protocol) => `${protocol}//`).join(" or ");
    throw new Error(`Environment variable ${name} must use ${protocols}.`);
  }

  return value;
}
