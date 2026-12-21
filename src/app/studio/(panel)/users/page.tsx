import { SearchXIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { EmptyState } from "@/components/studio/empty-state";
import { ListPagination } from "@/components/studio/list-pagination";
import { buttonVariants } from "@/components/studio/ui/button";
import { UserRoleFilter } from "@/components/studio/users/user-role-filter";
import { UserSearch } from "@/components/studio/users/user-search";
import { UsersCards } from "@/components/studio/users/users-cards";
import { UsersTable } from "@/components/studio/users/users-table";
import { siteConfig } from "@/config/site";
import { requireRole } from "@/lib/auth/session";
import { parseUserListParams, userListHref } from "@/lib/studio/user-list";
import { getStudioUsers } from "@/lib/studio/users";

// The users of the site and their roles, at /studio/users. Admins only.
//
// The menu hides this section from editors, but that protects nothing: the
// URL can be typed, and each Server Action of the page can be called without
// it. The check that counts is requireRole("admin") here, in getStudioUsers
// and in every action (src/lib/studio/user-actions.ts), each reading the role
// from the database.
//
// As in the list of articles, what it shows lives in the URL
// (?role=editor&q=ana&page=2), and the page renders on each request, inside
// loading.tsx's <Suspense>.
export default async function UsersPage({ searchParams }: PageProps<"/studio/users">) {
  const currentUser = await requireRole("admin", "/studio/users");

  const params = parseUserListParams(await searchParams);
  const [list, t] = await Promise.all([
    getStudioUsers(params),
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.users" }),
  ]);

  // The reference for "hace 3 días": read once the page depends on the
  // request, as here, after reading the session.
  const now = new Date();
  const { role, query } = params;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <p className="max-w-2xl text-sm text-muted-foreground">{t("intro")}</p>

      <UserSearch role={role} query={query} />
      <UserRoleFilter role={role} query={query} />

      {/* A screen reader announces the new count when a tab or a search
          changes the list, since the page updates without moving focus. */}
      <p role="status" className="sr-only">
        {t("resultCount", { count: list.total })}
      </p>

      {list.users.length > 0 ? (
        <>
          {/* Both are rendered; CSS shows one. display: none also hides the
              other from screen readers. */}
          <div className="hidden md:block">
            <UsersTable users={list.users} currentUserId={currentUser.id} now={now} />
          </div>
          <UsersCards
            users={list.users}
            currentUserId={currentUser.id}
            now={now}
            className="md:hidden"
          />

          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <p>{t("notes.lastSeen")}</p>
            {list.users.some((user) => user.configuredAdmin) && <p>{t("notes.configured")}</p>}
          </div>
        </>
      ) : (
        <EmptyState
          icon={SearchXIcon}
          title={t("noResults.title")}
          description={t("noResults.description")}
        >
          <Link href={userListHref({})} className={buttonVariants({ variant: "outline" })}>
            {t("noResults.showAll")}
          </Link>
        </EmptyState>
      )}

      <ListPagination
        page={list.page}
        pageCount={list.pageCount}
        hrefForPage={(page) => userListHref({ role, query, page })}
      />
    </div>
  );
}
