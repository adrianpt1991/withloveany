import * as z from "zod";
import { routing } from "@/i18n/routing";

// The newsletter form of the home page and its Server Action,
// signUpForNewsletter: what the browser sends and how it is checked.

// What can go wrong with a sign-up: a key of Home.newsletter.errors.
export const NEWSLETTER_ERRORS = [
  // Next to the field.
  "emailRequired",
  "emailInvalid",
  // The form as a whole.
  "verification",
  "rejected",
  "rateLimited",
  "closed",
  "unavailable",
] as const;

export type NewsletterError = (typeof NEWSLETTER_ERRORS)[number];

// A trap for bots (a "honeypot"): a field people never see, and that bots,
// which fill in every field, give away by filling it in.
export const HONEYPOT_FIELD = "website";

export type NewsletterFormValues = {
  email: string;
  locale: string;
  turnstileToken: string;
  honeypot: string;
};

export function readNewsletterForm(formData: FormData): NewsletterFormValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };

  return {
    email: text("email"),
    locale: text("locale"),
    // The hidden field that Turnstile's widget adds to the form.
    turnstileToken: text("cf-turnstile-response"),
    honeypot: text(HONEYPOT_FIELD),
  };
}

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "emailRequired")
    // The longest address Buttondown takes.
    .max(254, "emailInvalid")
    .pipe(z.email("emailInvalid")),
  // The page's language, in a hidden field. Another value means a tampered
  // request.
  locale: z.enum(routing.locales, "unavailable"),
  // Empty while the widget is still working, or when it could not load.
  // Cloudflare's tokens have 2048 characters at most.
  turnstileToken: z.string().min(1, "verification").max(2048, "verification"),
});

// The first error, in the order of the schema: the address comes first.
export function newsletterError(error: z.ZodError): NewsletterError {
  const message = error.issues[0]?.message;
  return NEWSLETTER_ERRORS.find((code) => code === message) ?? "unavailable";
}
