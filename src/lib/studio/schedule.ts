// Days and time zones, for scheduled publishing. Any picks a day, not a
// time: an article scheduled for a day goes out on the morning of that day,
// in the site's time zone (siteConfig.timeZone), with the daily cron job
// (src/app/api/cron/publish-scheduled/route.ts).
//
// Pure functions, without "server-only": the publish dialog uses them in
// the browser too, and the tests pass any time zone and any "now".

// A calendar day, such as "2026-12-23": the value of an <input type="date">.
export type Day = string;

// The first day Any can schedule an article for: tomorrow, in the site's
// time zone. Today's morning has already come, or is about to.
export function earliestScheduleDay(now: Date, timeZone: string): Day {
  return addDays(localDay(now, timeZone), 1);
}

// The day an instant falls on in a time zone. At 23:30 UTC on 21 December
// it is already the 22nd in Madrid.
export function localDay(instant: Date, timeZone: string): Day {
  const { year, month, day } = zonedParts(instant, timeZone);
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

// The day `days` days after `day` (or before, if negative). Plain calendar
// arithmetic, in UTC, where every day lasts 24 hours.
export function addDays(day: Day, days: number): Day {
  const [year, month, date] = parseDay(day);
  return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10);
}

// The instant a day begins in a time zone: what scheduled_at stores. The
// 22nd of December begins at 23:00 UTC on the 21st in Madrid (UTC+1), and
// the 15th of July at 22:00 UTC on the 14th (UTC+2, summer time).
export function startOfLocalDay(day: Day, timeZone: string): Date {
  const [year, month, date] = parseDay(day);
  // Midnight in UTC, then moved by the zone's offset from UTC.
  const utcMidnight = Date.UTC(year, month - 1, date);
  const first = utcMidnight - offsetAt(utcMidnight, timeZone);
  // Once more with the offset at that first guess: they differ when the
  // clocks change between the two instants.
  const second = utcMidnight - offsetAt(first, timeZone);
  // In the rare zone where midnight does not exist (its clocks jump from
  // 23:59 to 01:00), the day begins at the first guess, 01:00.
  return new Date(localDay(new Date(second), timeZone) === day ? second : first);
}

// The scheduled articles whose day has come at `now`: those whose day
// began at or before it. Earlier days too, so a day the cron job missed is
// caught up the next morning. Articles without a date are skipped.
export function duePosts<T extends { scheduledAt: Date | null }>(posts: T[], now: Date): T[] {
  return posts.filter((post) => post.scheduledAt !== null && post.scheduledAt <= now);
}

// The city of an IANA time zone, for "hora de Madrid": "Europe/Madrid" →
// "Madrid", "America/New_York" → "New York".
export function timeZoneCity(timeZone: string): string {
  return timeZone.slice(timeZone.lastIndexOf("/") + 1).replaceAll("_", " ");
}

// How far the zone's clocks are ahead of UTC at an instant, in
// milliseconds: 3,600,000 in Madrid in winter.
function offsetAt(instant: number, timeZone: string): number {
  const { year, month, day, hour, minute, second } = zonedParts(new Date(instant), timeZone);
  const wallClock = Date.UTC(year, month - 1, day, hour, minute, second);
  // The wall clock has no milliseconds: drop the instant's too.
  return wallClock - Math.floor(instant / 1000) * 1000;
}

// What the zone's clocks show at an instant, as numbers.
function zonedParts(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    // 0 to 23: without it, midnight can come out as hour 24.
    hourCycle: "h23",
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((candidate) => candidate.type === type)?.value);

  return {
    year: part("year"),
    month: part("month"),
    day: part("day"),
    hour: part("hour"),
    minute: part("minute"),
    second: part("second"),
  };
}

function parseDay(day: Day): [number, number, number] {
  const [year, month, date] = day.split("-").map(Number);
  return [year, month, date];
}

function pad(value: number, length: number): string {
  return String(value).padStart(length, "0");
}
