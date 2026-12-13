import { useTranslations } from "next-intl";
import { PostGridSkeleton } from "@/components/content/post-grid";
import { FilterBarSkeleton } from "@/components/journal/filter-bar";
import { JournalHeader } from "@/components/journal/journal-header";
import { Container } from "@/components/ui/container";

// Next.js wraps the journal page in <Suspense fallback={<JournalLoading />}>.
// This skeleton mirrors the page (same spacing, the real title, the filter
// bar and six cards), so nothing jumps when the posts arrive.
export default function JournalLoading() {
  const t = useTranslations("Journal");

  return (
    <main className="pt-12 pb-20 md:pt-20 md:pb-28">
      <Container>
        <JournalHeader />

        <FilterBarSkeleton className="mt-10 md:mt-14" />

        <p role="status" className="sr-only">
          {t("loading")}
        </p>

        <PostGridSkeleton count={6} className="mt-10 md:mt-14" />
      </Container>
    </main>
  );
}
