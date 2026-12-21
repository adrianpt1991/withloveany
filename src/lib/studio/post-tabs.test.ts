import { describe, expect, it } from "vitest";
import { parsePostTab, postTabHref } from "./post-tabs";

const ID = "9a66c7a1-71b0-4e6c-bcc1-379a33f2b7bf";

describe("parsePostTab", () => {
  it("reads the language of the URL", () => {
    expect(parsePostTab({ lang: "es" })).toBe("es");
  });

  it.each([
    { name: "no language", searchParams: {} },
    { name: "a language the site does not have", searchParams: { lang: "fr" } },
    { name: "a repeated language", searchParams: { lang: ["en", "es"] } },
  ])("opens English with $name", ({ searchParams }) => {
    expect(parsePostTab(searchParams)).toBe("en");
  });
});

describe("postTabHref", () => {
  it("leaves the default language out of the URL", () => {
    expect(postTabHref(ID, "en")).toBe(`/studio/posts/${ID}`);
  });

  it("puts any other language in it", () => {
    expect(postTabHref(ID, "es")).toBe(`/studio/posts/${ID}?lang=es`);
  });

  it("reads back the tab it links to", () => {
    const search = new URL(postTabHref(ID, "es"), "http://localhost").searchParams;
    expect(parsePostTab(Object.fromEntries(search))).toBe("es");
  });
});
