// A flash message: a notice that survives one redirect. A Server Action that
// redirects cannot show a toast itself (the code after redirect() never
// runs, on the server or in the browser), so it leaves the notice in a
// short-lived cookie. The page it redirects to reads the cookie and shows
// the toast, and the browser then deletes the cookie (FlashToast).
//
// Pure code: the action, the page and the client component all import it.

export const FLASH_COOKIE = "studio-flash";

// The notices, as keys of the Studio.flash messages.
export const FLASHES = [
  "postDeleted",
  "imageDeleted",
  "translationDeleted",
  "roomDeleted",
  "categoryDeleted",
  "tagDeleted",
] as const;

export type Flash = (typeof FLASHES)[number];

// Reads the cookie's value. Anything unknown, such as a hand-edited cookie,
// shows nothing.
export function toFlash(value: string | undefined): Flash | null {
  return FLASHES.find((flash) => flash === value) ?? null;
}
