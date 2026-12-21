import { useFormatter, useTranslations } from "next-intl";
import type { LocalizedPost } from "@/lib/content/types";

type PostMetaProps = {
  post: Pick<LocalizedPost, "publishedAt" | "readingTime">;
  // "Nov 28 · 6 min" instead of "Nov 28, 2026 · 6 min read", for narrow cards.
  short?: boolean;
};

// The publication date and reading time, formatted for the current locale.
// It returns a fragment, so the caller picks the wrapper and its style.
export function PostMeta({ post, short = false }: PostMetaProps) {
  const t = useTranslations("Article");
  const format = useFormatter();

  const date = format.dateTime(
    new Date(post.publishedAt),
    short
      ? { month: "short", day: "numeric" }
      : { year: "numeric", month: "short", day: "numeric" },
  );
  const readingTime = short
    ? t("readingTimeShort", { minutes: post.readingTime })
    : t("readingTime", { minutes: post.readingTime });

  return (
    <>
      <time dateTime={post.publishedAt}>{date}</time> · {readingTime}
    </>
  );
}
