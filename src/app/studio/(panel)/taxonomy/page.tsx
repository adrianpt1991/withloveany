import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { requireRole } from "@/lib/auth/session";

// Seasons, rooms, categories and tags: not built yet. Editors and admins.
// See the dashboard (../page.tsx) for why the page has its own <Suspense>.
export default function TaxonomyPage() {
  return (
    <Suspense fallback={null}>
      <Taxonomy />
    </Suspense>
  );
}

async function Taxonomy() {
  await requireRole("editor", "/studio/taxonomy");
  return <ComingSoon />;
}
