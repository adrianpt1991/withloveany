// Server environment variables, read and checked in one place. The rest of
// the code calls these functions instead of reading process.env.
//
// No "server-only" import on purpose: drizzle-kit, the seed script and the
// tests run in plain Node, where that package throws. The values cannot leak
// anyway, because Next.js only bundles NEXT_PUBLIC_ variables for the browser.
//
// Error messages name the variable but never include its value, so a failing
// build or script cannot print a connection string.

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
