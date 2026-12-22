import { describe, expect, it } from "vitest";
import { localizedAlternates, localizedPaths } from "./localized-paths";

describe("localizedPaths", () => {
  it("gives a page without a slug a path in every locale", () => {
    expect(localizedPaths({ pathname: "/about" })).toEqual({
      en: "/about",
      es: "/es/about",
    });
  });

  it("gives the privacy policy a path in every locale", () => {
    expect(localizedPaths({ pathname: "/privacy" })).toEqual({
      en: "/privacy",
      es: "/es/privacy",
    });
  });

  it("gives the newsletter's confirmation page a path in every locale", () => {
    // Buttondown redirects to the English one: changing it breaks that link.
    expect(localizedPaths({ pathname: "/newsletter/confirmed" })).toEqual({
      en: "/newsletter/confirmed",
      es: "/es/newsletter/confirmed",
    });
  });

  it("gives the home page the bare locale prefix", () => {
    expect(localizedPaths({ pathname: "/" })).toEqual({ en: "/", es: "/es" });
  });

  it("uses the slug of each locale", () => {
    const paths = localizedPaths({
      pathname: "/journal/[slug]",
      slugs: { en: "candlelit-corner", es: "rincon-a-la-luz-de-las-velas" },
    });

    expect(paths).toEqual({
      en: "/journal/candlelit-corner",
      es: "/es/journal/rincon-a-la-luz-de-las-velas",
    });
  });

  it("leaves out a locale without a slug", () => {
    const paths = localizedPaths({
      pathname: "/journal/[slug]",
      slugs: { en: "candlelit-corner" },
    });

    expect(paths).toEqual({ en: "/journal/candlelit-corner" });
  });

  it("builds taxonomy paths", () => {
    expect(
      localizedPaths({ pathname: "/seasons/[slug]", slugs: { en: "autumn", es: "otono" } }),
    ).toEqual({ en: "/seasons/autumn", es: "/es/seasons/otono" });
  });
});

describe("localizedAlternates", () => {
  const paths = { en: "/journal/candlelit-corner", es: "/es/journal/rincon" };

  it("points the canonical URL to the current locale", () => {
    expect(localizedAlternates("en", paths).canonical).toBe("/journal/candlelit-corner");
    expect(localizedAlternates("es", paths).canonical).toBe("/es/journal/rincon");
  });

  it("lists every locale and x-default, the English version", () => {
    expect(localizedAlternates("es", paths).languages).toEqual({
      en: "/journal/candlelit-corner",
      es: "/es/journal/rincon",
      "x-default": "/journal/candlelit-corner",
    });
  });

  it("lists only the locales the page exists in", () => {
    expect(localizedAlternates("en", { en: "/journal/candlelit-corner" }).languages).toEqual({
      en: "/journal/candlelit-corner",
      "x-default": "/journal/candlelit-corner",
    });
  });

  it("has no x-default without an English version", () => {
    expect(localizedAlternates("es", { es: "/es/journal/rincon" }).languages).toEqual({
      es: "/es/journal/rincon",
    });
  });
});
