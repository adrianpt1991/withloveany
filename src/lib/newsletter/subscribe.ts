import "server-only";
import type { Locale } from "next-intl";
import * as z from "zod";
import { getButtondownApiKey } from "@/lib/env";

// The newsletter's subscribers live in Buttondown, never in our database:
// Buttondown stores them, sends the confirmation email and handles the
// unsubscribe links. This is the only file that knows about it, so another
// provider can take its place without touching the form or its Server Action.
//
// API reference: https://docs.buttondown.com/api-subscribers-create

const SUBSCRIBERS_URL = "https://api.buttondown.com/v1/subscribers";

// Pinned: Buttondown can release a new version without changing the answers
// this file reads.
const API_VERSION = "2026-11-10";

// For all the requests of one sign-up together: nobody waits longer.
const TIMEOUT_MS = 8000;

export type Subscription = {
  email: string;
  // The language of the page they signed up on.
  locale: Locale;
  // Buttondown's firewall uses it to tell people from spam. Without it, every
  // sign-up seems to come from Vercel's few addresses, which looks like spam.
  // Undefined locally. Only passed on: never stored or logged here.
  ipAddress: string | undefined;
};

export type SubscribeResult =
  // Buttondown has sent the confirmation email. They are not subscribed until
  // they follow its link.
  | "pendingConfirmation"
  // Already on the list, confirmed or not. Never tell the visitor: see
  // signup-action.ts.
  | "alreadySubscribed"
  | "invalidEmail"
  // The firewall took it for spam, or the address is blocked.
  | "rejected"
  // Too many requests, or over the daily limit of new subscribers.
  | "rateLimited"
  // The newsletter takes no one else: its plan is full, or it is under review.
  | "closed"
  // Buttondown is down, too slow, or answered something unexpected.
  | "unavailable";

// Asks Buttondown to add a subscriber, who then has to confirm by email.
//
// The confirmation is never skipped. Without a `type`, a new subscriber
// starts as "unactivated" and gets the email; "regular" would subscribe them
// at once, so this file never sends it.
export async function subscribe({
  email,
  locale,
  ipAddress,
}: Subscription): Promise<SubscribeResult> {
  const apiKey = getButtondownApiKey();
  if (apiKey === null) {
    console.warn("Newsletter sign-up simulated: BUTTONDOWN_API_KEY is not set. Nothing was sent.");
    return "pendingConfirmation";
  }

  const api: Api = { apiKey, signal: AbortSignal.timeout(TIMEOUT_MS) };

  const subscriber = { email_address: email, ip_address: ipAddress };
  let created = await send(api, "POST", "", { ...subscriber, metadata: { locale } });
  // Metadata is a paid feature of Buttondown. The free plan takes it in this
  // request, but nothing says that it always will. Losing the language is
  // better than losing the subscriber.
  if (created?.status === 403 && created.error.code === "feature_disabled") {
    console.warn("Buttondown refused the metadata: signing up without the language.");
    created = await send(api, "POST", "", subscriber);
  }

  const result = toResult(created);
  return result === "alreadySubscribed" ? askToConfirmAgain(api, email) : result;
}

// An address that is already on the list belongs to one of three people:
//
// - Someone who unsubscribed and wants to come back. Moving them back to
//   "unactivated" sends a new confirmation email. Buttondown only allows it
//   for unsubscribed people, so nobody can pause the subscription of someone
//   else by typing their address. (Its shortcut, the collision header "add",
//   would subscribe them again without asking.)
// - Someone who never confirmed, and may have lost the email: a reminder
//   sends it again.
// - A confirmed subscriber: nothing to do.
async function askToConfirmAgain(api: Api, email: string): Promise<SubscribeResult> {
  const path = `/${encodeURIComponent(email)}`;

  const resubscribed = await send(api, "PATCH", path, { type: "unactivated" });
  if (resubscribed?.ok) {
    return "pendingConfirmation";
  }
  // A 400 says that they are not unsubscribed. Anything else is a failure.
  if (resubscribed?.status !== 400) {
    return toResult(resubscribed);
  }

  // Whatever it answers, the visitor sees the same: for a confirmed
  // subscriber, a refusal is the expected answer.
  await send(api, "POST", `${path}/send-reminder`);
  return "alreadySubscribed";
}

type Api = { apiKey: string; signal: AbortSignal };

// What Buttondown answered. Null when there was no answer: a network error,
// or the time ran out.
type Reply = { ok: boolean; status: number; error: ApiError } | null;

// An error's body: a code and a text, or a list of the fields that failed
// validation, with a 422. Any other shape, such as the HTML page of a server
// error, reads as an empty error.
const apiErrorSchema = z
  .object({
    code: z.string().optional(),
    detail: z.union([z.string(), z.array(z.object({ loc: z.array(z.unknown()) }))]).optional(),
  })
  .catch({});

type ApiError = z.infer<typeof apiErrorSchema>;

async function send(
  { apiKey, signal }: Api,
  method: "POST" | "PATCH",
  path: string,
  body?: Record<string, unknown>,
): Promise<Reply> {
  // The logs name the step, the status and the error code. Never the URL or
  // the error's text: both can carry the subscriber's address.
  const step = path.endsWith("/send-reminder") ? "reminder" : method;

  try {
    const response = await fetch(`${SUBSCRIBERS_URL}${path}`, {
      method,
      headers: {
        Authorization: `Token ${apiKey}`,
        "X-API-Version": API_VERSION,
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
      signal,
    });
    if (response.ok) {
      return { ok: true, status: response.status, error: {} };
    }

    const error = apiErrorSchema.parse(await response.json().catch(() => null));
    console.warn(
      `Buttondown refused a newsletter request (${step}): ` +
        `status ${response.status}, code ${error.code ?? "none"}.`,
    );
    return { ok: false, status: response.status, error };
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown error";
    console.error(`Buttondown did not answer a newsletter request (${step}): ${reason}.`);
    return null;
  }
}

function toResult(reply: Reply): SubscribeResult {
  if (reply === null) {
    return "unavailable";
  }
  if (reply.ok) {
    return "pendingConfirmation";
  }

  const { status, error } = reply;
  if (status === 429) {
    return "rateLimited";
  }
  // Over the daily limit of new subscribers (100 at first), Buttondown
  // answers 400 instead of 429, with no documented code: only a text that
  // points to its imports endpoint.
  if (typeof error.detail === "string" && error.detail.includes("/imports")) {
    return "rateLimited";
  }
  // A 422 lists the fields that failed. Any field but the address is a
  // mistake of ours, not of the visitor's.
  if (Array.isArray(error.detail)) {
    const isEmail = error.detail.some(({ loc }) => loc.includes("email_address"));
    return isEmail ? "invalidEmail" : "unavailable";
  }

  switch (error.code) {
    case "email_already_exists":
    case "subscriber_already_exists":
      return "alreadySubscribed";
    case "email_invalid":
    case "email_empty":
      return "invalidEmail";
    case "email_blocked":
    case "ip_address_spammy":
    case "subscriber_blocked":
      return "rejected";
    case "rate_limited":
      return "rateLimited";
    case "newsletter_not_accepting_subscribers":
      return "closed";
    default:
      return "unavailable";
  }
}
