import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { requireRole } from "@/lib/auth/session";

// Users and roles: not built yet. Admins only.
// See ../layout.tsx for why the page has its own <Suspense>.
export default function UsersPage() {
  return (
    <Suspense fallback={null}>
      <Users />
    </Suspense>
  );
}

async function Users() {
  await requireRole("admin", "/studio/users");
  return <ComingSoon />;
}
