// Relative import: drizzle-kit loads this file outside Next.js, without the
// "@/" path alias.
import { getNeonDevEndpointId } from "../lib/env";

// Stops a script that writes to the database (migrations, Drizzle Studio, the
// seed) unless the connection string points to the Neon "development" branch.
// Setting ALLOW_NON_DEV_DATABASE=true is the explicit confirmation to target
// another branch, such as production.
//
// Only the endpoint ID is printed, never the connection string.
export function assertDevelopmentDatabase(connectionString: string): void {
  // "ep-cool-rain-123456-pooler.eu-central-1.aws.neon.tech" → "ep-cool-rain-123456"
  const endpointId = new URL(connectionString).hostname.split(".")[0].replace(/-pooler$/, "");

  if (process.env.ALLOW_NON_DEV_DATABASE === "true") {
    console.warn(
      `⚠ ALLOW_NON_DEV_DATABASE=true: using database endpoint ${endpointId} without checking ` +
        "that it is the development branch.",
    );
    return;
  }

  if (endpointId !== getNeonDevEndpointId()) {
    throw new Error(
      `Database endpoint ${endpointId} is not the development branch set in ` +
        "NEON_DEV_ENDPOINT_ID. Check the database URLs in .env.local. To use this " +
        "database on purpose, run the command again with ALLOW_NON_DEV_DATABASE=true.",
    );
  }
}
