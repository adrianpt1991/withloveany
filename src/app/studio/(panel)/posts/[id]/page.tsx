import { ArrowLeftIcon, PencilLineIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/studio/empty-state";
import { DeleteDraftButton } from "@/components/studio/posts/delete-draft-button";
import { PostLocales } from "@/components/studio/posts/post-locales";
import { PostStatusBadge } from "@/components/studio/posts/post-status-badge";
import { buttonVariants } from "@/components/studio/ui/button";
import { siteConfig } from "@/config/site";
import { requireRole } from "@/lib/auth/session";
import { getStudioPost } from "@/lib/studio/posts";
import { cn } from "@/lib/utils";

// An article's page in the studio, at /studio/posts/[id]. For now only its
// title, its status and, for a draft, "Eliminar": the content editor arrives
// in step 3.11 and the settings in step 3.6.
//
// params only exists once a request arrives, so the page renders on each
// request, inside loading.tsx's <Suspense>.
export default async function PostPage({ params }: PageProps<"/studio/posts/[id]">) {
  const { id } = await params;
  await requireRole("editor", `/studio/posts/${id}`);

  const [post, t] = await Promise.all([
    getStudioPost(id),
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.posts" }),
  ]);

  // An id that matches no post, or is not a uuid. The studio's 404 is the
  // site's own (studio/not-found.tsx), as for any unknown path under
  // /studio.
  if (!post) {
    notFound();
  }

  const title = post.title ?? t("untitled");

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <Link
        href="/studio/posts"
        className={cn(buttonVariants({ variant: "ghost" }), "-ml-2.5 self-start")}
      >
        <ArrowLeftIcon aria-hidden="true" />
        {t("editor.back")}
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h2
            className={cn(
              "text-xl break-words",
              post.title === null && "font-normal text-muted-foreground italic",
            )}
          >
            {title}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <PostStatusBadge status={post.status} />
            <PostLocales locales={post.locales} />
          </div>
        </div>

        {/* Only drafts can be deleted. The action checks it again: the
            post may have been published since this page was rendered. */}
        {post.status === "draft" && <DeleteDraftButton postId={post.id} title={title} />}
      </div>

      <EmptyState
        icon={PencilLineIcon}
        title={t("editor.comingSoon.title")}
        description={t("editor.comingSoon.description")}
        className="rounded-lg border border-dashed py-16"
      />
    </div>
  );
}
