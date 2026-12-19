import { usePathname } from "next/navigation";
import { safeCallbackUrl } from "@/lib/auth/callback-url";

// The href of a "Sign in" link: the sign-in page, with the current page as
// callbackUrl so that the reader comes back to it. It is the browser path,
// with the /es prefix when there is one. On the home page and on the sign-in
// page itself, safeCallbackUrl gives "/" and the parameter is left out.
// Pass it to the localized Link, which adds the /es prefix to /sign-in.
export function useSignInHref() {
  const callbackUrl = safeCallbackUrl(usePathname());

  return callbackUrl === "/" ? "/sign-in" : { pathname: "/sign-in", query: { callbackUrl } };
}
