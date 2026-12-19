import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

// Returns a function that signs the reader out. The Better Auth client then
// updates every useSession() on the page, and router.refresh() renders the
// Server Components of the current page again, for those that depend on the
// session.
export function useSignOut() {
  const router = useRouter();

  return async function signOut() {
    await authClient.signOut();
    router.refresh();
  };
}
