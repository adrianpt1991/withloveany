import { describe, expect, it } from "vitest";
import { findSection, getNavItems, isActive } from "./nav-items";

describe("getNavItems", () => {
  it("shows editors the content sections only", () => {
    expect(getNavItems("editor").map((item) => item.label)).toEqual([
      "dashboard",
      "posts",
      "media",
      "comments",
      "taxonomy",
    ]);
  });

  it("shows admins every section", () => {
    expect(getNavItems("admin")).toHaveLength(8);
  });

  it("shows readers nothing", () => {
    expect(getNavItems("reader")).toEqual([]);
  });
});

describe("isActive", () => {
  it("marks the dashboard only on /studio itself", () => {
    expect(isActive("/studio", "/studio")).toBe(true);
    expect(isActive("/studio/posts", "/studio")).toBe(false);
  });

  it("marks a section on its own path and its subpaths", () => {
    expect(isActive("/studio/posts", "/studio/posts")).toBe(true);
    expect(isActive("/studio/posts/123", "/studio/posts")).toBe(true);
  });

  it("does not mark paths that only start the same", () => {
    expect(isActive("/studio/postscript", "/studio/posts")).toBe(false);
  });
});

describe("findSection", () => {
  it("finds the section of a path", () => {
    expect(findSection("/studio")?.label).toBe("dashboard");
    expect(findSection("/studio/posts/123")?.label).toBe("posts");
  });

  it("finds nothing outside the sections", () => {
    expect(findSection("/studio/unknown")).toBeUndefined();
  });
});
