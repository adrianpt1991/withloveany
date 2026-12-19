import { ExternalLinkIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { CurrentUser } from "@/lib/auth/session";
import { MobileSidebar } from "./mobile-sidebar";
import { SectionTitle } from "./section-title";
import { buttonVariants } from "./ui/button";
import { StudioUserMenu } from "./user-menu";

// The bar at the top of every studio page: the menu button on small screens,
// the section's title, a link to the site and the user menu.
export async function StudioHeader({ user }: { user: CurrentUser }) {
  // The studio's own language, passed explicitly: without it, next-intl
  // would use the language of the request, which under /studio is the
  // site's default (src/i18n/request.ts).
  const t = await getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.header" });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4 md:px-8">
      <MobileSidebar role={user.role} />
      <SectionTitle />

      <div className="ml-auto flex shrink-0 items-center gap-1">
        {/* buttonVariants on next/link: a link that looks like a button.
            Base UI's Button always acts as a button, so it does not render
            links. "/" is the site in its default language. */}
        <Link href="/" target="_blank" className={buttonVariants({ variant: "ghost" })}>
          <ExternalLinkIcon aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{t("viewSite")}</span>
          <span className="sr-only">{t("newTab")}</span>
        </Link>

        <StudioUserMenu user={user} />
      </div>
    </header>
  );
}
