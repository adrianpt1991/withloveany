import { useTranslations } from "next-intl";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { LocalizedPost } from "@/lib/content/types";

// "Autumn · Living room", or only the room for all-year posts.
// The first room is the main one.
export function PostLabel({ post, className }: { post: LocalizedPost; className?: string }) {
  const tSeasons = useTranslations("Seasons");

  const label = [post.season ? tSeasons(post.season) : null, post.rooms[0]?.name]
    .filter(Boolean)
    .join(" · ");

  return (
    <Eyebrow tone="accent" className={className}>
      {label}
    </Eyebrow>
  );
}
