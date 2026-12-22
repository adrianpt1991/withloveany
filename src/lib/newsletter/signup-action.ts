"use server";

import "server-only";
import { ipAddress } from "@vercel/functions";
import { headers } from "next/headers";
import { verifyTurnstileToken } from "@/lib/turnstile";
import {
  type NewsletterError,
  newsletterError,
  newsletterSchema,
  readNewsletterForm,
} from "@/lib/validation/newsletter";
import { subscribe } from "./subscribe";

export type NewsletterSignupState =
  | { status: "success" }
  // The address as it was typed, so that it stays in the field to be fixed.
  | { status: "error"; error: NewsletterError; email: string }
  | null;

// Signs someone up for the newsletter. Public, unlike the studio's actions:
// it has no requireRole(), and anyone can call it with a plain POST, without
// the form. So it checks everything itself, from the cheapest check to the
// most expensive.
export async function signUpForNewsletter(
  _previousState: NewsletterSignupState,
  formData: FormData,
): Promise<NewsletterSignupState> {
  const values = readNewsletterForm(formData);
  const fail = (error: NewsletterError): NewsletterSignupState => ({
    status: "error",
    error,
    email: values.email,
  });

  // 1. The shape of the data.
  const input = newsletterSchema.safeParse(values);
  if (!input.success) {
    return fail(newsletterError(input.error));
  }

  // 2. The trap. The bot gets the usual answer: an error would tell it what to
  // change.
  if (values.honeypot !== "") {
    return { status: "success" };
  }

  // 3. A person, according to Cloudflare.
  const verification = await verifyTurnstileToken(input.data.turnstileToken);
  if (verification !== "valid") {
    return fail(verification === "invalid" ? "verification" : "unavailable");
  }

  // 4. The sign-up. On Vercel, ipAddress() reads a header that Vercel sets
  // itself, so a visitor cannot forge it.
  const { email, locale } = input.data;
  const result = await subscribe({ email, locale, ipAddress: ipAddress(await headers()) });

  switch (result) {
    // The same answer for both, on purpose. "You are already subscribed" would
    // let anyone find out who reads the newsletter, one address at a time
    // (email enumeration).
    case "pendingConfirmation":
    case "alreadySubscribed":
      return { status: "success" };
    case "invalidEmail":
      return fail("emailInvalid");
    default:
      return fail(result);
  }
}
