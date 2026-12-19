import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { requireRole } from "@/lib/auth/session";

// Articles: not built yet. Editors and admins.
// See the dashboard (../page.tsx) for why the page has its own <Suspense>.
export default function PostsPage() {
  return (
    <Suspense fallback={null}>
      <Posts />
    </Suspense>
  );
}

async function Posts() {
  await requireRole("editor", "/studio/posts");
  return <ComingSoon />;
}
