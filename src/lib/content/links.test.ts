import { describe, expect, it } from "vitest";
import { isSafeHref, normalizeLinkInput } from "./links";

describe("isSafeHref", () => {
  it.each([
    "https://www.instagram.com/withloveany",
    "http://example.com",
    "HTTPS://EXAMPLE.COM/Path?q=1#top",
    "mailto:hello@withloveany.com",
    "/journal/autumn-table-with-hydrangeas-and-pears",
    "/es/journal/mesa-de-otono#detalles",
    "/",
  ])("accepts %j", (href) => {
    expect(isSafeHref(href)).toBe(true);
  });

  it.each([
    ["javascript:alert(1)", "runs code"],
    ["JavaScript:alert(1)", "runs code, in capitals"],
    [" javascript:alert(1)", "runs code, after a space"],
    ["data:text/html,<script>alert(1)</script>", "is a data URL"],
    ["vbscript:msgbox(1)", "runs code"],
    ["ftp://example.com", "has another protocol"],
    ["tel:+34600000000", "has another protocol"],
    ["example.com", "has no protocol"],
    ["www.example.com/path", "has no protocol"],
    ["//example.com", "is protocol-relative, another site"],
    ["/\\example.com", "becomes //example.com in the browser"],
    ["/\t/example.com", "becomes //example.com in the browser"],
    ["https://instagram.com@example.com", "hides the real host behind a user name"],
    ["", "is empty"],
    [`https://example.com/${"a".repeat(2048)}`, "is too long"],
  ])("rejects %j, which %s", (href) => {
    expect(isSafeHref(href)).toBe(false);
  });
});

describe("normalizeLinkInput", () => {
  it.each([
    ["example.com", "https://example.com"],
    ["  instagram.com/withloveany  ", "https://instagram.com/withloveany"],
    ["https://example.com/a?b=c", "https://example.com/a?b=c"],
    ["http://example.com", "http://example.com"],
    ["hello@withloveany.com", "mailto:hello@withloveany.com"],
    ["mailto:hello@withloveany.com", "mailto:hello@withloveany.com"],
    ["/journal/autumn-table", "/journal/autumn-table"],
  ])("turns %j into %j", (input, href) => {
    expect(normalizeLinkInput(input)).toBe(href);
  });

  it.each([
    ["", "is empty"],
    ["   ", "is only spaces"],
    ["javascript:alert(1)", "runs code"],
    ["data:text/html,hi", "is a data URL"],
    ["hello", "has no domain"],
    ["two words.com", "has a space"],
    ["//example.com", "is protocol-relative"],
    ["user@example.com/path", "would hide the host behind a user name"],
  ])("rejects %j, which %s", (input) => {
    expect(normalizeLinkInput(input)).toBeNull();
  });
});
