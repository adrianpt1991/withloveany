import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import {
  NEWSLETTER_ERRORS,
  newsletterError,
  type NewsletterFormValues,
  newsletterSchema,
  readNewsletterForm,
} from "./newsletter";

const VALUES: NewsletterFormValues = {
  email: "reader@example.com",
  locale: "en",
  turnstileToken: "fake-token",
  honeypot: "",
};

function errorOf(values: Partial<NewsletterFormValues>) {
  const { error } = newsletterSchema.safeParse({ ...VALUES, ...values });
  return error ? newsletterError(error) : null;
}

describe("readNewsletterForm", () => {
  it("reads the fields as the browser sends them", () => {
    const formData = new FormData();
    formData.set("email", " reader@example.com ");
    formData.set("locale", "es");
    formData.set("cf-turnstile-response", "fake-token");
    formData.set("website", "https://spam.example");

    expect(readNewsletterForm(formData)).toEqual({
      email: " reader@example.com ",
      locale: "es",
      turnstileToken: "fake-token",
      honeypot: "https://spam.example",
    });
  });

  it("reads a missing field, or a file, as empty", () => {
    const formData = new FormData();
    formData.set("email", new File(["x"], "x.txt"));

    expect(readNewsletterForm(formData)).toEqual({
      email: "",
      locale: "",
      turnstileToken: "",
      honeypot: "",
    });
  });
});

describe("newsletterSchema", () => {
  it("accepts an address, without the spaces around it", () => {
    const input = newsletterSchema.parse({ ...VALUES, email: "  reader+tag@example.co.uk " });

    expect(input.email).toBe("reader+tag@example.co.uk");
  });

  it.each(["", "   "])("asks for the address when it is %j", (email) => {
    expect(errorOf({ email })).toBe("emailRequired");
  });

  it.each([
    "reader",
    "reader@example",
    "reader@@example.com",
    "a b@example.com",
    `${"a".repeat(250)}@example.com`,
  ])("rejects %s", (email) => {
    expect(errorOf({ email })).toBe("emailInvalid");
  });

  it("rejects a language the site does not have", () => {
    expect(errorOf({ locale: "fr" })).toBe("unavailable");
  });

  it("needs a Turnstile token of a possible length", () => {
    expect(errorOf({ turnstileToken: "" })).toBe("verification");
    expect(errorOf({ turnstileToken: "a".repeat(2049) })).toBe("verification");
    expect(errorOf({ turnstileToken: "a".repeat(2048) })).toBeNull();
  });

  it("reports the address first", () => {
    expect(errorOf({ email: "reader", turnstileToken: "" })).toBe("emailInvalid");
  });
});

describe("NEWSLETTER_ERRORS", () => {
  it("has a message for each error", () => {
    expect(Object.keys(en.Home.newsletter.errors).sort()).toEqual([...NEWSLETTER_ERRORS].sort());
  });
});
