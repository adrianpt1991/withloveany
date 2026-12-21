import type { Metadata } from "next";
import { hasLocale, type Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleHeaderSkeleton } from "@/components/article/article-header";
import { ArticleView } from "@/components/article/article-view";
import { PreviewBanner } from "@/components/article/preview-banner";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { siteConfig } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import type { LocalizedPaths } from "@/lib/localized-paths";
import { getPreviewArticle } from "@/lib/studio/preview";

// The studio's preview of an article, at /preview/[id] (/es/preview/[id] for
// its Spanish translation): what is saved, whatever the article's status,
// with the site's own header, styles and article template (ArticleView).
// It lives here, not under /studio, because the studio has its own root
// layout and stylesheet.
//
// Private: getPreviewArticle checks the session and the role on every
// request, and reads the database without a cache. Without a session the
// visitor is sent to sign in (the proxy does it first, for a visitor with
// no session cookie at all); a reader gets the 404. Nothing on the site
// links here, and the sitemap only lists published articles.

// No instant navigation to this page: the editor opens it in a new tab,
// and nothing on the site links to it. Its id is only known per request
// (there is no generateStaticParams), so the header's client components,
// which read the URL, cannot be prerendered for it. `instant = false` lets
// the page render on each request instead, as the taxonomy pages do for
// unknown slugs.
export const instant = false;

// No request data here: the title and the robots tag go into the <head>
// at once, for everyone, instead of streaming in later.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.preview" });

  return {
    title: t("metaTitle"),
    robots: { index: false, follow: false },
  };
}

type PreviewParams = PageProps<"/[locale]/preview/[id]">["params"];

// As on the article's page, params is read inside <Suspense>: the shell
// (the header, the footer and the skeleton) is the same for every article.
export default function PreviewPage({ params }: PageProps<"/[locale]/preview/[id]">) {
  return (
    <Suspense
      fallback={
        <main>
          <ArticleHeaderSkeleton />
        </main>
      }
    >
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: PreviewParams }) {
  const { locale, id } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const preview = await getPreviewArticle(id, locale, previewPath(locale, id));

  if (!preview) {
    notFound();
  }

  // The preview of each translation: the language switcher and "Also
  // available in…" move between them, not to the published pages.
  const paths: LocalizedPaths = {};
  for (const translated of preview.locales) {
    paths[translated] = previewPath(translated, id);
  }

  return (
    <>
      <PreviewBanner postId={id} status={preview.status} />
      <CurrentPagePaths paths={paths} />
      <main>
        <ArticleView post={preview.article} locale={locale} paths={paths} />
      </main>
    </>
  );
}

// /preview/[id] in English, /es/preview/[id] in Spanish.
function previewPath(locale: Locale, id: string): string {
  return getPathname({ locale, href: `/preview/${id}` });
}
