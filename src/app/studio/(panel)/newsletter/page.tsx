import { Suspense } from "react";
import { NewsletterGuide } from "@/components/studio/newsletter/newsletter-guide";
import { requireRole } from "@/lib/auth/session";

// How to write and send the newsletter, in Buttondown. Admins only.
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
  return <NewsletterGuide />;
}
