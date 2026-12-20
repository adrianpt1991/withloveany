import { MediaSkeleton } from "@/components/studio/media/media-skeleton";

// Next.js wraps the library in <Suspense fallback={<MediaLoading />}>, as it
// does the list of articles.
export default function MediaLoading() {
  return <MediaSkeleton />;
}
