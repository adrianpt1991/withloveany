import type { Locale } from "next-intl";
import { RichText } from "@/components/content/rich-text";
import { Container } from "@/components/ui/container";
import type { ArticlePageData } from "@/lib/content/types";
import type { LocalizedPaths } from "@/lib/localized-paths";
import { ArticleClosing } from "./article-closing";
import { ArticleHeader } from "./article-header";
import { RelatedPosts } from "./related-posts";

type ArticleViewProps = {
  post: ArticlePageData;
  locale: Locale;
  // The article's paths in each locale, for the link to its translation.
  paths: LocalizedPaths;
};

// An article as readers see it: its header, its text, the signature and the
// related posts. The article's page and the studio's preview
// (/preview/[id]) both render this, so the preview cannot drift from the
// real page.
export function ArticleView({ post, locale, paths }: ArticleViewProps) {
  return (
    <>
      <article className="pb-16 md:pb-20">
        <ArticleHeader post={post} paths={paths} />

        <Container className="mt-10 md:mt-16">
          <RichText doc={post.content} images={post.images} />
          <ArticleClosing />
        </Container>
      </article>

      <RelatedPosts post={post} locale={locale} />
    </>
  );
}
