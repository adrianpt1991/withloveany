import { Suspense } from "react";
import { ComingSoon } from "@/components/studio/coming-soon";
import { requireRole } from "@/lib/auth/session";

// Subscribers and newsletter issues: not built yet. Admins only.
// See ../layout.tsx for why the page has its own <Suspense>.
export default function NewsletterPage() {
  return (
    <Suspense fallback={null}>
      <Newsletter />
    </Suspense>
  );
}

async function Newsletter() {
  await requireRole("admin", "/studio/newsletter");
  return <ComingSoon />;
}
