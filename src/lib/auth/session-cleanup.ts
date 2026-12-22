import "server-only";
import { lt } from "drizzle-orm";
import { db } from "@/db";
import { sessions } from "@/db/schema";

// How long an expired session is kept. Each one holds an IP address and a
// browser, and Better Auth only deletes it when that browser comes back, so
// without this the rest would stay forever.
//
// Not deleted as soon as they expire: /studio/users reads from them when a
// user was last here (src/lib/studio/users.ts).
//
// The privacy policy states this number (Privacy.retention in messages/):
// change both together.
const DAYS_KEPT = 30;

const DAY_IN_MS = 24 * 60 * 60 * 1000;

// Sessions that expired before this instant are deleted.
export function sessionCutoff(now: Date): Date {
  return new Date(now.getTime() - DAYS_KEPT * DAY_IN_MS);
}

// Deletes the sessions that expired long ago, and returns how many. The
// daily cron job calls it. Nobody is signed out: they had all expired.
export async function deleteOldSessions(now: Date): Promise<number> {
  const deleted = await db
    .delete(sessions)
    .where(lt(sessions.expiresAt, sessionCutoff(now)))
    .returning({ id: sessions.id });
  return deleted.length;
}
