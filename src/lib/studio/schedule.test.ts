import { describe, expect, it } from "vitest";
import {
  addDays,
  duePosts,
  earliestScheduleDay,
  localDay,
  startOfLocalDay,
  timeZoneCity,
} from "./schedule";

const MADRID = "Europe/Madrid";

// The time the cron job is set to in vercel.json: 05:00 UTC.
const cronRun = (day: string) => new Date(`${day}T05:00:00Z`);

describe("localDay", () => {
  it.each([
    // Winter (UTC+1): Madrid's day begins at 23:00 UTC the day before.
    { instant: "2026-12-21T22:59:59Z", day: "2026-12-21" },
    { instant: "2026-12-21T23:00:00Z", day: "2026-12-22" },
    { instant: "2026-12-21T23:30:00Z", day: "2026-12-22" },
    // Summer (UTC+2): at 22:00 UTC.
    { instant: "2026-07-14T21:59:59Z", day: "2026-07-14" },
    { instant: "2026-07-14T22:00:00Z", day: "2026-07-15" },
    // New Year's Eve: already next year in Madrid.
    { instant: "2026-12-31T23:00:00Z", day: "2027-01-01" },
  ])("puts $instant on $day in Madrid", ({ instant, day }) => {
    expect(localDay(new Date(instant), MADRID)).toBe(day);
  });

  it("depends on the zone", () => {
    const instant = new Date("2026-12-21T23:30:00Z");

    expect(localDay(instant, "UTC")).toBe("2026-12-21");
    expect(localDay(instant, "America/New_York")).toBe("2026-12-21");
    expect(localDay(instant, "Asia/Tokyo")).toBe("2026-12-22");
  });
});

describe("addDays", () => {
  it.each([
    { day: "2026-12-21", days: 1, result: "2026-12-22" },
    { day: "2026-12-31", days: 1, result: "2027-01-01" },
    { day: "2026-02-28", days: 1, result: "2026-03-01" },
    { day: "2028-02-28", days: 1, result: "2028-02-29" },
    { day: "2026-03-01", days: -1, result: "2026-02-28" },
    // Days when the clocks change are days like any other.
    { day: "2026-03-28", days: 2, result: "2026-03-30" },
    { day: "2026-10-24", days: 2, result: "2026-10-26" },
  ])("$day plus $days is $result", ({ day, days, result }) => {
    expect(addDays(day, days)).toBe(result);
  });
});

describe("startOfLocalDay", () => {
  it.each([
    // Winter: UTC+1.
    { day: "2026-12-22", start: "2026-12-21T23:00:00.000Z" },
    { day: "2027-01-01", start: "2026-12-31T23:00:00.000Z" },
    // Summer: UTC+2.
    { day: "2026-07-15", start: "2026-07-14T22:00:00.000Z" },
    // The clocks go forward at 02:00 on 29 March, after midnight: the day
    // begins in winter time and the next one in summer time.
    { day: "2026-03-29", start: "2026-03-28T23:00:00.000Z" },
    { day: "2026-03-30", start: "2026-03-29T22:00:00.000Z" },
    // They go back at 03:00 on 25 October.
    { day: "2026-10-25", start: "2026-10-24T22:00:00.000Z" },
    { day: "2026-10-26", start: "2026-10-25T23:00:00.000Z" },
  ])("$day begins at $start in Madrid", ({ day, start }) => {
    expect(startOfLocalDay(day, MADRID).toISOString()).toBe(start);
  });

  it("finds midnight when the offset changes between it and midnight UTC", () => {
    // Sydney moves from UTC+10 to UTC+11 at 02:00 on 4 October: midnight is
    // still UTC+10, but midnight UTC, ten hours later, is already UTC+11.
    expect(startOfLocalDay("2026-10-04", "Australia/Sydney").toISOString()).toBe(
      "2026-10-03T14:00:00.000Z",
    );
  });

  it("starts at 01:00 where midnight does not exist", () => {
    // Santiago de Chile moves its clocks from 24:00 to 01:00 on 6 September.
    expect(startOfLocalDay("2026-09-06", "America/Santiago").toISOString()).toBe(
      "2026-09-06T04:00:00.000Z",
    );
  });

  it.each([MADRID, "UTC", "America/New_York", "Australia/Sydney", "America/Santiago"])(
    "gives an instant on the same day, for every day of 2026, in %s",
    (timeZone) => {
      for (let day = "2026-01-01"; day < "2027-01-01"; day = addDays(day, 1)) {
        const start = startOfLocalDay(day, timeZone);

        expect(localDay(start, timeZone)).toBe(day);
        // The first instant of the day: a minute earlier is the day before.
        expect(localDay(new Date(start.getTime() - 60_000), timeZone)).toBe(addDays(day, -1));
      }
    },
  );
});

describe("earliestScheduleDay", () => {
  it("is tomorrow in Madrid", () => {
    expect(earliestScheduleDay(new Date("2026-12-21T10:00:00Z"), MADRID)).toBe("2026-12-22");
  });

  it("follows Madrid's day, not UTC's", () => {
    // 00:30 on the 22nd in Madrid, still the 21st in UTC: tomorrow is the
    // 23rd.
    expect(earliestScheduleDay(new Date("2026-12-21T23:30:00Z"), MADRID)).toBe("2026-12-23");
    // 23:30 on the 21st in Madrid.
    expect(earliestScheduleDay(new Date("2026-12-21T22:30:00Z"), MADRID)).toBe("2026-12-22");
  });

  it("crosses the end of the year", () => {
    expect(earliestScheduleDay(new Date("2026-12-31T12:00:00Z"), MADRID)).toBe("2027-01-01");
  });
});

describe("duePosts", () => {
  // Scheduled for the 22nd of December, as the studio stores it.
  const for22nd = { id: "22nd", scheduledAt: startOfLocalDay("2026-12-22", MADRID) };

  it("is not due the evening before in Madrid", () => {
    // 23:59 on the 21st in Madrid.
    expect(duePosts([for22nd], new Date("2026-12-21T22:59:00Z"))).toEqual([]);
  });

  it("is due from midnight in Madrid, while UTC is still on the 21st", () => {
    expect(duePosts([for22nd], new Date("2026-12-21T23:00:00Z"))).toEqual([for22nd]);
  });

  it("is due when the cron job runs that morning", () => {
    expect(duePosts([for22nd], cronRun("2026-12-22"))).toEqual([for22nd]);
  });

  it("is due on the morning of its day in summer too", () => {
    const for15thJuly = { id: "summer", scheduledAt: startOfLocalDay("2026-07-15", MADRID) };

    expect(duePosts([for15thJuly], cronRun("2026-07-14"))).toEqual([]);
    expect(duePosts([for15thJuly], cronRun("2026-07-15"))).toEqual([for15thJuly]);
  });

  it("is due on the days the clocks change", () => {
    for (const day of ["2026-03-29", "2026-03-30", "2026-10-25", "2026-10-26"]) {
      const post = { id: day, scheduledAt: startOfLocalDay(day, MADRID) };

      expect(duePosts([post], cronRun(addDays(day, -1)))).toEqual([]);
      expect(duePosts([post], cronRun(day))).toEqual([post]);
    }
  });

  it("keeps the overdue ones, skips the future ones and those without a date", () => {
    const overdue = { id: "overdue", scheduledAt: startOfLocalDay("2026-12-20", MADRID) };
    const future = { id: "future", scheduledAt: startOfLocalDay("2026-12-23", MADRID) };
    const undated = { id: "undated", scheduledAt: null };

    expect(duePosts([overdue, for22nd, future, undated], cronRun("2026-12-22"))).toEqual([
      overdue,
      for22nd,
    ]);
  });
});

describe("timeZoneCity", () => {
  it.each([
    { timeZone: MADRID, city: "Madrid" },
    { timeZone: "America/New_York", city: "New York" },
    { timeZone: "America/Argentina/Buenos_Aires", city: "Buenos Aires" },
    { timeZone: "UTC", city: "UTC" },
  ])("names $timeZone after $city", ({ timeZone, city }) => {
    expect(timeZoneCity(timeZone)).toBe(city);
  });
});
