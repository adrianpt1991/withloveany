import { describe, expect, it } from "vitest";
import { parseUserListParams, userListHref } from "./user-list";

describe("parseUserListParams", () => {
  it("reads the role, the search and the page", () => {
    expect(parseUserListParams({ role: "editor", q: "  ana  ", page: "2" })).toEqual({
      role: "editor",
      query: "ana",
      page: 2,
    });
  });

  it("shows everyone, from the first page, with no parameters", () => {
    expect(parseUserListParams({})).toEqual({ role: undefined, query: undefined, page: 1 });
  });

  it.each([
    ["an unknown role", { role: "owner" }],
    ["a repeated role", { role: ["admin", "reader"] }],
    ["an empty search", { q: "   " }],
    ["page 0", { page: "0" }],
    ["a page that is not a number", { page: "two" }],
    ["a page too large to be exact", { page: "9999999999999999" }],
  ])("ignores %s", (_, searchParams) => {
    expect(parseUserListParams(searchParams)).toEqual({
      role: undefined,
      query: undefined,
      page: 1,
    });
  });

  it("cuts a long search", () => {
    expect(parseUserListParams({ q: "a".repeat(500) }).query).toHaveLength(100);
  });
});

describe("userListHref", () => {
  it("leaves out the defaults", () => {
    expect(userListHref({})).toBe("/studio/users");
    expect(userListHref({ page: 1 })).toBe("/studio/users");
  });

  it("keeps the role, the search and the page", () => {
    expect(userListHref({ role: "admin", query: "ana lópez", page: 3 })).toBe(
      "/studio/users?role=admin&q=ana+l%C3%B3pez&page=3",
    );
  });

  it("reads back what it writes", () => {
    const params = { role: "reader" as const, query: "x&y", page: 2 };
    const url = new URL(userListHref(params), "https://example.com");
    expect(parseUserListParams(Object.fromEntries(url.searchParams))).toEqual(params);
  });
});
