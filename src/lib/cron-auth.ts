import { createHash, timingSafeEqual } from "node:crypto";

// Whether a request's Authorization header carries the cron secret, as
// Vercel Cron sends it: "Bearer <CRON_SECRET>". null when the request has no
// such header.
//
// A plain === stops at the first character that differs, so how long it
// takes says how much of a guess was right, and an attacker who measures
// it could find the secret one character at a time. timingSafeEqual always
// compares every byte. It needs two values of the same length: comparing
// their SHA-256 hashes, always 32 bytes, gives it that without revealing the
// secret's length either.
export function isAuthorizedCronRequest(authorization: string | null, secret: string): boolean {
  if (authorization === null) {
    return false;
  }
  return timingSafeEqual(sha256(authorization), sha256(`Bearer ${secret}`));
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}
