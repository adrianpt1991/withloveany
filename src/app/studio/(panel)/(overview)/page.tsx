import { getTranslations } from "next-intl/server";
import { LatestComments } from "@/components/studio/dashboard/latest-comments";
import { PostCounts } from "@/components/studio/dashboard/post-counts";
import { RecentPosts } from "@/components/studio/dashboard/recent-posts";
import { NewPostButton } from "@/components/studio/posts/new-post-button";
import { siteConfig } from "@/config/site";
import { requireRole } from "@/lib/auth/session";
import { getPostCountsByStatus, getRecentlyEditedPosts } from "@/lib/studio/dashboard";

// The dashboard, at /studio. (overview) is a route group, like (panel): it
// keeps this folder out of the URL. It exists so that loading.tsx, next to
// this page, applies to the dashboard only, not to the other sections.
//
// loading.tsx wraps this page in <Suspense>, with the skeleton as fallback,
// so the page can wait for the session and the data at its top level.
export default async function DashboardPage() {
  const user = await requireRole("editor", "/studio");

  // Promise.all starts the three at once and waits for all of them, instead
  // of one after another.
  const [counts, recentPosts, t] = await Promise.all([
    getPostCountsByStatus(),
    getRecentlyEditedPosts(),
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.dashboard" }),
  ]);

  // With Cache Components, the current time can only be read once the page
  // depends on the request, as here, after reading the session.
  const now = new Date();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl">{t("greeting", { name: user.name })}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("intro")}</p>
        </div>

        <NewPostButton className="items-start sm:items-end" />
      </div>

      <PostCounts counts={counts} />

      <div className="grid gap-6 lg:grid-cols-3">
        <RecentPosts posts={recentPosts} now={now} className="lg:col-span-2" />
        <LatestComments />
      </div>
    </div>
  );
}
