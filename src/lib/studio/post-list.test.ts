import { describe, expect, it } from "vitest";
import {
  countPages,
  escapeLikePattern,
  MAX_QUERY_LENGTH,
  parsePostListParams,
  postListHref,
} from "./post-list";

describe("parsePostListParams", () => {
  it("reads every parameter", () => {
    expect(parsePostListParams({ status: "draft", q: "hydrangeas", page: "3" })).toEqual({
      status: "draft",
      query: "hydrangeas",
      page: 3,
    });
  });

  it("shows every article on the first page without parameters", () => {
    expect(parsePostListParams({})).toEqual({ status: undefined, query: undefined, page: 1 });
  });

  it("ignores an unknown status", () => {
    expect(parsePostListParams({ status: "archived" }).status).toBeUndefined();
  });

  it("ignores repeated parameters, which arrive as an array", () => {
    expect(
      parsePostListParams({ status: ["draft", "published"], q: ["a", "b"], page: ["2", "3"] }),
    ).toEqual({ status: undefined, query: undefined, page: 1 });
  });

  it("trims the search", () => {
    expect(parsePostListParams({ q: "  autumn table  " }).query).toBe("autumn table");
  });

  it("treats a blank search as no search", () => {
    expect(parsePostListParams({ q: "   " }).query).toBeUndefined();
  });

  it("cuts a long search", () => {
    const query = parsePostListParams({ q: "a".repeat(500) }).query;
    expect(query).toHaveLength(MAX_QUERY_LENGTH);
  });

  it.each(["0", "-1", "1.5", "2abc", "abc", "", "99999999999999999999"])(
    "goes to the first page for ?page=%s",
    (page) => {
      expect(parsePostListParams({ page }).page).toBe(1);
    },
  );
});

describe("postListHref", () => {
  it("leaves out the default values", () => {
    expect(postListHref({})).toBe("/studio/posts");
    expect(postListHref({ page: 1 })).toBe("/studio/posts");
  });

  it("keeps the status, the search and the page", () => {
    expect(postListHref({ status: "scheduled", query: "table", page: 2 })).toBe(
      "/studio/posts?status=scheduled&q=table&page=2",
    );
  });

  it("encodes the search", () => {
    expect(postListHref({ query: "50% & more" })).toBe("/studio/posts?q=50%25+%26+more");
  });

  it("reads back what it writes", () => {
    const params = { status: "draft" as const, query: "dried hydrangeas", page: 4 };
    const search = new URL(postListHref(params), "http://localhost").searchParams;
    expect(parsePostListParams(Object.fromEntries(search))).toEqual(params);
  });
});

describe("countPages", () => {
  it("has one page when there are no articles", () => {
    expect(countPages(0)).toBe(1);
  });

  it("fills each page with 20 articles", () => {
    expect(countPages(20)).toBe(1);
    expect(countPages(21)).toBe(2);
    expect(countPages(45)).toBe(3);
  });
});

describe("escapeLikePattern", () => {
  it("leaves ordinary text as it is", () => {
    expect(escapeLikePattern("Dried hydrangeas")).toBe("Dried hydrangeas");
  });

  it("escapes the wildcards", () => {
    expect(escapeLikePattern("50%")).toBe("50\\%");
    expect(escapeLikePattern("a_b")).toBe("a\\_b");
  });

  it("escapes the escape character too", () => {
    expect(escapeLikePattern("a\\%")).toBe("a\\\\\\%");
  });
});
