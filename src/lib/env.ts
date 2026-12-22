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

// The API key of the newsletter in Buttondown, which stores the subscribers.
// Null when it is not set: sign-ups are then simulated, so that local work and
// preview deployments never write to the real list. In production it is
// required.
export function getButtondownApiKey(): string | null {
  if (isProduction()) {
    return readRequired("BUTTONDOWN_API_KEY");
  }
  return process.env.BUTTONDOWN_API_KEY || null;
}

// Cloudflare Turnstile, which keeps bots out of the newsletter form: the site
// key goes to the browser, in the page, and the secret key checks the result
// on the server. Outside production, a missing key becomes Cloudflare's own
// test key, which always passes, on any domain:
// https://developers.cloudflare.com/turnstile/troubleshooting/testing/
export function getTurnstileSiteKey(): string {
  return readTurnstileKey("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
}

export function getTurnstileSecretKey(): string {
  return readTurnstileKey("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
}

// Throws when a variable the newsletter form needs is missing. The home page
// calls it while it is prerendered: a production build without them fails,
// instead of publishing a form that cannot work.
export function assertNewsletterEnv(): void {
  getButtondownApiKey();
  getTurnstileSiteKey();
  getTurnstileSecretKey();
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

// Whether this is the live site. Vercel sets VERCEL_ENV, during the build and
// at runtime; it is missing everywhere else. NODE_ENV would not do: it is
// "production" in preview deployments and in a local build too.
function isProduction(): boolean {
  return process.env.VERCEL_ENV === "production";
}

function readTurnstileKey(name: string, testKey: string): string {
  if (!isProduction()) {
    return process.env[name] || testKey;
  }

  const value = readRequired(name);
  // Every test key starts with 1x, 2x or 3x and ten zeros. In production, the
  // ones that always pass would let every bot in.
  if (/^[123]x0{10}/.test(value)) {
    throw new Error(
      `Environment variable ${name} is a Turnstile test key. Production needs the real one, ` +
        "from the Cloudflare dashboard → Turnstile.",
    );
  }
  return value;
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
