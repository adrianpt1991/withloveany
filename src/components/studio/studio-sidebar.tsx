"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";
import { getNavItems, isActive } from "./nav-items";

type StudioSidebarProps = {
  role: Role;
  // Called when a link is followed, so that the mobile panel can close.
  onNavigate?: () => void;
};

// The logo and the navigation: in the fixed sidebar on large screens and in
// the mobile panel. A Client Component because it reads the current path, to
// mark the link of the section the user is in.
//
// The links use next/link, not next-intl's Link: the studio has no language
// prefix.
export function StudioSidebar({ role, onNavigate }: StudioSidebarProps) {
  const t = useTranslations("Studio");
  const tNav = useTranslations("Studio.nav");
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <Link href="/studio" onClick={onNavigate} className="flex flex-col px-6 pt-7 pb-6">
        <span className="font-script text-[40px] leading-none">Withlove</span>
        <span className="mt-1 pl-0.5 text-[11px] font-medium tracking-[0.3em] text-muted-foreground uppercase">
          {t("brand")}
        </span>
      </Link>

      <nav aria-label={tNav("label")} className="px-3">
        <ul className="flex flex-col gap-0.5">
          {getNavItems(role).map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  // Tells screen readers which link is the current page.
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    active && "bg-muted font-medium text-foreground",
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {tNav(label)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
