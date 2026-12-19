import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { POST_STATUSES, type PostStatus } from "@/lib/content/types";
import { postListHref } from "@/lib/studio/post-list";
import { cn } from "@/lib/utils";

type PostStatusFilterProps = {
  // The status in the URL. undefined: every status.
  status?: PostStatus;
  query?: string;
  className?: string;
};

// The tabs above the list: Todos, Borradores, Programados and Publicados.
// They look like tabs but are links: each one is a URL of its own, which can
// be bookmarked or opened in another tab. shadcn's Tabs are for panels inside
// one page, without navigating. Each tab keeps the search and goes back to
// the first page.
export async function PostStatusFilter({ status, query, className }: PostStatusFilterProps) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.posts.filter",
  });

  // "All" (no status) first, then every status.
  const tabs = [
    { status: undefined, label: t("all") },
    ...POST_STATUSES.map((value) => ({ status: value, label: t(value) })),
  ];

  return (
    // On small screens the tabs scroll sideways if they do not fit.
    <nav aria-label={t("label")} className={cn("overflow-x-auto", className)}>
      <ul className="flex border-b">
        {tabs.map((tab) => {
          const isActive = tab.status === status;

          return (
            <li key={tab.status ?? "all"}>
              {/* -mb-px puts the link's bottom border over the list's, so
                  the active tab's line replaces it. */}
              <Link
                href={postListHref({ status: tab.status, query })}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "-mb-px flex h-10 items-center border-b-2 border-transparent px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
                  isActive && "border-foreground font-medium text-foreground",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
