import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { requireRole } from "@/lib/auth/session";

// The dashboard. Its content arrives in step 3.2.
//
// requireRole() reads the session, so the content waits for the request
// behind its own <Suspense>. The layout's boundary is not enough: on a
// navigation inside the studio the layout stays as it is, and only the page
// renders again.
export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <Dashboard />
    </Suspense>
  );
}

// The real protection of the page: the navigation only hides links.
async function Dashboard() {
  await requireRole("editor", "/studio");
  return <ComingSoon />;
}
