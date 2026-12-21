import { describe, expect, it } from "vitest";
import { type PublishFacts, publishChecklist } from "./publish-checklist";

const READY = { ready: true, missing: [] };

// An article with everything it needs, in English only.
const COMPLETE: PublishFacts = {
  translations: [{ locale: "en", readiness: READY }],
  cover: { altEn: "A table set with pears and linen" },
  hasSeason: true,
  hasCategory: true,
  roomCount: 2,
};

// The state of one item, by its key.
function stateOf(facts: PublishFacts, key: string) {
  return publishChecklist(facts).items.find((item) => item.key === key)?.state;
}

describe("publishChecklist", () => {
  it("lets a complete article be published", () => {
    const checklist = publishChecklist(COMPLETE);

    expect(checklist.canPublish).toBe(true);
    expect(checklist.readyLocales).toEqual(["en"]);
    expect(checklist.items).toEqual([
      { key: "english", state: "ok", missing: [] },
      { key: "cover", state: "ok" },
      { key: "season", state: "ok", allYear: false },
      { key: "category", state: "ok" },
      { key: "rooms", state: "ok" },
    ]);
  });

  it("says what the English version lacks", () => {
    const facts: PublishFacts = {
      ...COMPLETE,
      translations: [{ locale: "en", readiness: { ready: false, missing: ["slug", "excerpt"] } }],
    };
    const checklist = publishChecklist(facts);

    expect(checklist.canPublish).toBe(false);
    expect(checklist.items[0]).toEqual({
      key: "english",
      state: "missing",
      missing: ["slug", "excerpt"],
    });
    expect(checklist.readyLocales).toEqual([]);
  });

  it("treats an article without its English version as lacking all of it", () => {
    const facts: PublishFacts = { ...COMPLETE, translations: [] };
    expect(publishChecklist(facts).items[0]).toEqual({
      key: "english",
      state: "missing",
      missing: ["title", "slug", "excerpt", "content"],
    });
  });

  it.each([
    { what: "a cover", facts: { cover: null }, key: "cover" },
    { what: "a cover with alt text", facts: { cover: { altEn: "  " } }, key: "cover" },
    { what: "a category", facts: { hasCategory: false }, key: "category" },
    { what: "a room", facts: { roomCount: 0 }, key: "rooms" },
  ])("waits for $what", ({ facts, key }) => {
    const incomplete = { ...COMPLETE, ...facts };

    expect(stateOf(incomplete, key)).toBe("missing");
    expect(publishChecklist(incomplete).canPublish).toBe(false);
  });

  it("accepts an article for all year", () => {
    const allYear = { ...COMPLETE, hasSeason: false };
    const checklist = publishChecklist(allYear);

    expect(checklist.items).toContainEqual({ key: "season", state: "ok", allYear: true });
    expect(checklist.canPublish).toBe(true);
  });

  it("publishes a ready Spanish version with the article", () => {
    const facts: PublishFacts = {
      ...COMPLETE,
      translations: [
        { locale: "es", readiness: READY },
        { locale: "en", readiness: READY },
      ],
    };
    const checklist = publishChecklist(facts);

    expect(checklist.items.at(-1)).toEqual({ key: "translation", locale: "es", state: "ok" });
    expect(checklist.readyLocales).toEqual(["es", "en"]);
  });

  it("warns about a Spanish version that is not ready, without stopping the article", () => {
    const facts: PublishFacts = {
      ...COMPLETE,
      translations: [
        { locale: "en", readiness: READY },
        { locale: "es", readiness: { ready: false, missing: ["content"] } },
      ],
    };
    const checklist = publishChecklist(facts);

    expect(checklist.items.at(-1)).toEqual({ key: "translation", locale: "es", state: "warning" });
    expect(checklist.canPublish).toBe(true);
    expect(checklist.readyLocales).toEqual(["en"]);
  });

  it("says nothing about a language the article does not have", () => {
    expect(publishChecklist(COMPLETE).items.some((item) => item.key === "translation")).toBe(false);
  });
});
