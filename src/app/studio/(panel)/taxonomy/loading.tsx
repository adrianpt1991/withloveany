import { TaxonomySkeleton } from "@/components/studio/taxonomy/taxonomy-skeleton";

// Next.js wraps the page in <Suspense fallback={<TaxonomyLoading />}>, as
// for the list of articles: the skeleton shows at once when Any opens
// Taxonomías from another section, and while a tab loads.
export default function TaxonomyLoading() {
  return <TaxonomySkeleton />;
}
