import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { requireRole } from "@/lib/auth/session";

// The active season and the social links: not built yet. Admins only.
// See the dashboard (../page.tsx) for why the page has its own <Suspense>.
export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  await requireRole("admin", "/studio/settings");
  return <ComingSoon />;
}
