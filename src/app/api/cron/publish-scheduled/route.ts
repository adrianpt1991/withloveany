import { headers } from "next/headers";
import { isAuthorizedCronRequest } from "@/lib/cron-auth";
import { getCronSecret } from "@/lib/env";
import { publishDuePosts } from "@/lib/studio/publishing";

// The daily cron job: publishes the scheduled articles whose day has come.
// Vercel Cron calls it once a day, in production only, with a GET and the
// header "Authorization: Bearer <CRON_SECRET>". It answers with how many
// articles it published, which Vercel keeps in the job's logs:
// {"published":1,"notReady":0,"failed":0}.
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

  return Response.json(await publishDuePosts(new Date()));
}
