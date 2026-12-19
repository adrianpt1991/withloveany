import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "@/lib/auth";
import { type Role, toRole } from "./roles";

// The signed-in user, as the rest of the site sees them: only what pages need.
// It leaves out the session itself, whose token must never reach the browser.
export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
};

// Reads the session cookie and looks the session and its user up in the
// database. Null when nobody is signed in or the session has expired.
//
// It reads the request, so a page that calls it renders on every request,
// behind a <Suspense> boundary. React's cache() runs it once per request,
// however many components call it.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return null;
  }

  const { id, name, email, image, role } = session.user;
  return { id, name, email, image: image ?? null, role: toRole(role) };
});
