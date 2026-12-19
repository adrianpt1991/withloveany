import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { requireRole } from "@/lib/auth/session";

// The image library: not built yet. Editors and admins.
// See the dashboard (../page.tsx) for why the page has its own <Suspense>.
export default function MediaPage() {
  return (
    <Suspense fallback={null}>
      <Media />
    </Suspense>
  );
}

async function Media() {
  await requireRole("editor", "/studio/media");
  return <ComingSoon />;
}
