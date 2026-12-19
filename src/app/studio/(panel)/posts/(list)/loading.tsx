import { PostsSkeleton } from "@/components/studio/posts/posts-skeleton";

// Next.js wraps the list in <Suspense fallback={<PostsLoading />}>. The
// skeleton is part of what Next.js prefetches for the list, so it shows at
// once when Any opens Articles from another section.
export default function PostsLoading() {
  return <PostsSkeleton />;
}
