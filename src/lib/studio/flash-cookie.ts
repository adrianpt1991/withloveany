import "server-only";
import { cookies } from "next/headers";
import { FLASH_COOKIE, type Flash } from "./flash";

// Leaves a notice for the page a Server Action redirects to (see flash.ts).
// A separate file because flash.ts is also imported by the browser, and
// next/headers only exists on the server.
//
// Not httpOnly: the browser deletes the cookie once shown. It holds nothing
// secret.
export async function setFlash(flash: Flash): Promise<void> {
  (await cookies()).set(FLASH_COOKIE, flash, {
    path: "/studio",
    maxAge: 60,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
