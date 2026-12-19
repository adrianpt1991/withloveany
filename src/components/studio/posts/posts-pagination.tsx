import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/studio/ui/button";
import { siteConfig } from "@/config/site";
import type { PostStatus } from "@/lib/content/types";
import { postListHref } from "@/lib/studio/post-list";
import { cn } from "@/lib/utils";

type PostsPaginationProps = {
  status?: PostStatus;
  query?: string;
  page: number;
  pageCount: number;
  className?: string;
};

// Previous and next page, keeping the status and the search. Nothing when
// the list fits on one page.
export async function PostsPagination({
  status,
  query,
  page,
  pageCount,
  className,
}: PostsPaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.posts.pagination",
  });

  const previous = (
    <>
      <ChevronLeftIcon aria-hidden="true" />
      {t("previous")}
    </>
  );
  const next = (
    <>
      {t("next")}
      <ChevronRightIcon aria-hidden="true" />
    </>
  );

  return (
    <nav
      aria-label={t("label")}
      className={cn("flex items-center justify-between gap-4", className)}
    >
      {page > 1 ? (
        <Link
          href={postListHref({ status, query, page: page - 1 })}
          className={buttonVariants({ variant: "outline" })}
        >
          {previous}
        </Link>
      ) : (
        <DisabledLink>{previous}</DisabledLink>
      )}

      <p className="text-sm text-muted-foreground">{t("page", { page, pageCount })}</p>

      {page < pageCount ? (
        <Link
          href={postListHref({ status, query, page: page + 1 })}
          className={buttonVariants({ variant: "outline" })}
        >
          {next}
        </Link>
      ) : (
        <DisabledLink>{next}</DisabledLink>
      )}
    </nav>
  );
}

// On the first or the last page: the button keeps its place, faded, so the
// page number does not move. It is not a link, and screen readers skip it,
// since there is nothing to follow.
function DisabledLink({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className={cn(buttonVariants({ variant: "outline" }), "opacity-50")}>
      {children}
    </span>
  );
}
