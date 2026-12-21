import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { type Role, ROLES } from "@/lib/auth/roles";
import { userListHref } from "@/lib/studio/user-list";
import { cn } from "@/lib/utils";

type UserRoleFilterProps = {
  // The role in the URL. undefined: every role.
  role?: Role;
  query?: string;
  className?: string;
};

// The tabs above the list: Todos, Lectores, Editores and Admins. Links, as
// the tabs of the list of articles (PostStatusFilter): each one keeps the
// search and goes back to the first page.
export async function UserRoleFilter({ role, query, className }: UserRoleFilterProps) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.users.filter",
  });

  const tabs = [
    { role: undefined, label: t("all") },
    ...ROLES.map((value) => ({ role: value, label: t(value) })),
  ];

  return (
    <nav aria-label={t("label")} className={cn("overflow-x-auto", className)}>
      <ul className="flex border-b">
        {tabs.map((tab) => {
          const isActive = tab.role === role;

          return (
            <li key={tab.role ?? "all"}>
              <Link
                href={userListHref({ role: tab.role, query })}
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
