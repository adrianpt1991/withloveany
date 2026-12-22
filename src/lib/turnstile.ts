import "server-only";
import * as z from "zod";
import { getTurnstileSecretKey } from "@/lib/env";

// Cloudflare Turnstile tells people from bots without a puzzle. The widget in
// the browser (src/components/home/turnstile-widget.tsx) gets a token, the
// form sends it, and the server asks Cloudflare whether it is genuine. The
// token alone proves nothing: anyone can send a made-up one.
//
// https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5000;

// The errors that are about the token: made up, expired (after five minutes)
// or already used. The others are about us or about Cloudflare.
const TOKEN_ERRORS = ["missing-input-response", "invalid-input-response", "timeout-or-duplicate"];

const verificationSchema = z.object({
  success: z.boolean(),
  "error-codes": z.array(z.string()).default([]),
});

export type TurnstileResult = "valid" | "invalid" | "unavailable";

export async function verifyTurnstileToken(token: string): Promise<TurnstileResult> {
  const secret = getTurnstileSecretKey();

  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const { success, "error-codes": codes } = verificationSchema.parse(await response.json());
    if (success) {
      return "valid";
    }
    if (codes.some((code) => TOKEN_ERRORS.includes(code))) {
      return "invalid";
    }
    // Such as invalid-input-secret: a wrong key on our side.
    console.error(`Turnstile could not check a token: ${codes.join(", ") || "no error code"}.`);
    return "unavailable";
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown error";
    console.error(`Turnstile did not answer: ${reason}.`);
    return "unavailable";
  }
}
