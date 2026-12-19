import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

// Every key path of a messages object, sorted: "Home.hero.autumn.title", …
function keysOf(messages: object, prefix = ""): string[] {
  return Object.entries(messages)
    .flatMap(([key, value]) =>
      typeof value === "object" && value !== null
        ? keysOf(value, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    )
    .sort();
}

describe("messages", () => {
  // English is the reference: the app's message types come from en.json.
  // A failure lists the keys Spanish is missing (-) or has in excess (+).
  it("has the same keys in Spanish as in English", () => {
    expect(keysOf(es)).toEqual(keysOf(en));
  });
});
