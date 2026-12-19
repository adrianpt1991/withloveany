import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

// Returns a function that signs the reader out. The Better Auth client then
// updates every useSession() on the page, and router.refresh() renders the
// Server Components of the current page again, for those that depend on the
// session: a private page sends the reader to sign in. The refresh also
// empties the router's cache, so the back button cannot show a private page
// as it was.
//
// The function resolves to whether the sign-out worked.
export function useSignOut() {
  const router = useRouter();

  return async function signOut(): Promise<boolean> {
    const { error } = await authClient.signOut();
    router.refresh();
    return error === null;
  };
}
