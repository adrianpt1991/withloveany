import { describe, expect, it } from "vitest";
import { summarizePost, toStatusCounts } from "./post-summary";

describe("toStatusCounts", () => {
  it("fills in 0 for the statuses no post has", () => {
    expect(toStatusCounts([{ status: "published", count: 4 }])).toEqual({
      draft: 0,
      scheduled: 0,
      published: 4,
    });
  });

  it("returns 0 for every status when there are no posts", () => {
    expect(toStatusCounts([])).toEqual({ draft: 0, scheduled: 0, published: 0 });
  });
});

describe("summarizePost", () => {
  const post = { id: "1", status: "draft" as const, updatedAt: new Date("2026-12-01") };

  it("takes the English title when there is one", () => {
    const summary = summarizePost(post, [
      { locale: "es", ready: true, title: "Hortensias secas" },
      { locale: "en", ready: true, title: "Dried hydrangeas" },
    ]);
    expect(summary.title).toBe("Dried hydrangeas");
  });

  it("falls back to another language's title", () => {
    expect(
      summarizePost(post, [{ locale: "es", ready: true, title: "Hortensias secas" }]).title,
    ).toBe("Hortensias secas");
  });

  it("skips a blank title", () => {
    const summary = summarizePost(post, [
      { locale: "en", ready: false, title: "  " },
      { locale: "es", ready: true, title: "Hortensias secas" },
    ]);
    expect(summary.title).toBe("Hortensias secas");
  });

  it("has no title without translations", () => {
    expect(summarizePost(post, [])).toMatchObject({ title: null, languages: [] });
  });

  it("lists the languages in the site's order, whatever their order in the input", () => {
    const summary = summarizePost(post, [
      { locale: "es", ready: false, title: "Hortensias secas" },
      { locale: "en", ready: true, title: "Dried hydrangeas" },
    ]);
    expect(summary.languages).toEqual([
      { locale: "en", ready: true },
      { locale: "es", ready: false },
    ]);
  });

  it("keeps the post's own fields", () => {
    expect(summarizePost(post, [])).toMatchObject({
      id: "1",
      status: "draft",
      updatedAt: post.updatedAt,
    });
  });
});
