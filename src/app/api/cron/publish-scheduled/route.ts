import { headers } from "next/headers";
import { deleteOldSessions } from "@/lib/auth/session-cleanup";
import { isAuthorizedCronRequest } from "@/lib/cron-auth";
import { getCronSecret } from "@/lib/env";
import { publishDuePosts } from "@/lib/studio/publishing";

// The daily cron job: publishes the scheduled articles whose day has come,
// then deletes the sessions that expired long ago. Vercel Cron calls it once
// a day, in production only, with a GET and the header
// "Authorization: Bearer <CRON_SECRET>". It answers with how many articles it
// published and sessions it deleted, which Vercel keeps in the job's logs:
// {"published":1,"notReady":0,"failed":0,"deletedSessions":3}.
//
// vercel.json sets it to "0 5 * * *", 05:00 UTC: Vercel's schedules are
// always in UTC. That is 06:00 in Madrid in winter (UTC+1) and 07:00 in
// summer (UTC+2). On the Hobby plan it runs at some minute within that
// hour. A day scheduled in the studio begins at midnight in Madrid, always
// before then, so the article goes out that morning.
//
// The proxy skips /api, so nothing redirects it, which Vercel Cron would not
// follow. Reading the request's headers makes the route dynamic: it runs on
// each call instead of being prerendered at build time.
export async function GET(): Promise<Response> {
  const authorization = (await headers()).get("authorization");
  if (!isAuthorizedCronRequest(authorization, getCronSecret())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const result = await publishDuePosts(now);
  return Response.json({ ...result, deletedSessions: await cleanUpSessions(now) });
}

// null if it fails. The articles are already published by then, so the job
// still succeeds, and tomorrow's run deletes what is left.
async function cleanUpSessions(now: Date): Promise<number | null> {
  try {
    return await deleteOldSessions(now);
  } catch (cause) {
    console.error("Could not delete the old sessions:", cause);
    return null;
  }
}
