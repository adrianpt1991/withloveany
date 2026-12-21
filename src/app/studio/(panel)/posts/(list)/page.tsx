import { FileTextIcon, SearchXIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import Link from "next/link";
import { EmptyState } from "@/components/studio/empty-state";
import { FlashToast } from "@/components/studio/flash-toast";
import { ListPagination } from "@/components/studio/list-pagination";
import { NewPostButton } from "@/components/studio/posts/new-post-button";
import { PostSearch } from "@/components/studio/posts/post-search";
import { PostStatusFilter } from "@/components/studio/posts/post-status-filter";
import { PostsCards } from "@/components/studio/posts/posts-cards";
import { PostsTable } from "@/components/studio/posts/posts-table";
import { buttonVariants } from "@/components/studio/ui/button";
import { siteConfig } from "@/config/site";
import { requireRole } from "@/lib/auth/session";
import { FLASH_COOKIE, toFlash } from "@/lib/studio/flash";
import { parsePostListParams, postListHref } from "@/lib/studio/post-list";
import { getStudioPosts } from "@/lib/studio/posts";

// The list of articles, at /studio/posts. (list) is a route group, like the
// dashboard's (overview): it keeps loading.tsx, next to this page, for the
// list only, not for /studio/posts/[id].
//
// What the list shows lives in the URL (?status=draft&q=table&page=2), not in
// state: a filtered list can be reloaded, bookmarked or shared, and the Back
// button returns to the previous one. searchParams only exists once a request
// arrives, so the page renders on each request, inside loading.tsx's
// <Suspense>.
export default async function PostsPage({ searchParams }: PageProps<"/studio/posts">) {
  await requireRole("editor", "/studio/posts");

  const params = parsePostListParams(await searchParams);
  const [list, t, tFlash, cookieStore] = await Promise.all([
    getStudioPosts(params),
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.posts" }),
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.flash" }),
    cookies(),
  ]);

  // A notice left by a Server Action that redirected here, such as "Borrador
  // eliminado" (see src/lib/studio/flash.ts).
  const flash = toFlash(cookieStore.get(FLASH_COOKIE)?.value);
  const flashToast = flash && <FlashToast flash={flash} message={tFlash(flash)} />;

  // With Cache Components, the current time can only be read once the page
  // depends on the request, as here, after reading the session.
  const now = new Date();

  const { status, query } = params;
  const hasFilters = status !== undefined || query !== undefined;

  // No articles at all: only an invitation to write the first one.
  if (list.total === 0 && !hasFilters) {
    return (
      <div className="mx-auto max-w-6xl">
        {flashToast}
        <EmptyState
          icon={FileTextIcon}
          title={t("empty.title")}
          description={t("empty.description")}
          className="rounded-lg border border-dashed py-16"
        >
          <NewPostButton label={t("empty.action")} className="items-center" />
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {flashToast}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PostSearch status={status} query={query} />
        <NewPostButton className="items-start sm:items-end" />
      </div>

      <PostStatusFilter status={status} query={query} />

      {/* A screen reader announces the new count when a tab or a search
          changes the list, since the page updates without moving focus. */}
      <p role="status" className="sr-only">
        {t("resultCount", { count: list.total })}
      </p>

      {list.posts.length > 0 ? (
        <>
          {/* Both are rendered; CSS shows one. display: none also hides the
              other from screen readers. */}
          <div className="hidden md:block">
            <PostsTable posts={list.posts} now={now} />
          </div>
          <PostsCards posts={list.posts} now={now} className="md:hidden" />
        </>
      ) : (
        <EmptyState
          icon={SearchXIcon}
          title={t("noResults.title")}
          description={t("noResults.description")}
        >
          <Link href={postListHref({})} className={buttonVariants({ variant: "outline" })}>
            {t("noResults.showAll")}
          </Link>
        </EmptyState>
      )}

      <ListPagination
        page={list.page}
        pageCount={list.pageCount}
        hrefForPage={(page) => postListHref({ status, query, page })}
      />
    </div>
  );
}
