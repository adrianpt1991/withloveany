import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { requireRole } from "@/lib/auth/session";

// Comment moderation: not built yet. Editors and admins.
// See the dashboard (../page.tsx) for why the page has its own <Suspense>.
export default function CommentsPage() {
  return (
    <Suspense fallback={null}>
      <Comments />
    </Suspense>
  );
}

async function Comments() {
  await requireRole("editor", "/studio/comments");
  return <ComingSoon />;
}
