import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { type ReactNode, Suspense } from "react";
import { StudioHeader } from "@/components/studio/studio-header";
import { StudioSidebar } from "@/components/studio/studio-sidebar";
import { ToastProvider } from "@/components/studio/ui/toast";
import { siteConfig } from "@/config/site";
import { hasRole } from "@/lib/auth/roles";
import { getCurrentUser } from "@/lib/auth/session";

// The frame of the studio's sections: sidebar, header and content. (panel) is
// a route group: the parentheses keep the folder out of the URL, so its pages
// still live at /studio, /studio/posts…, while studio/[...rest] and
// studio/not-found.tsx stay outside the frame.
//
// The studio's interface is in its own language (siteConfig.studioLocale),
// passed explicitly to next-intl, whatever the request's language.
const locale = siteConfig.studioLocale;

// The tab reads "Studio · Withlove by Any" only for editors and admins. For
// anyone else the page is a 404, whose title must not give the studio away.
export async function generateMetadata(): Promise<Metadata> {
  const user = await getCurrentUser();

  if (user && hasRole(user.role, "editor")) {
    const t = await getTranslations({ locale, namespace: "Studio" });
    return { title: t("metaTitle") };
  }

  const t = await getTranslations("NotFound");
  return { title: t("metaTitle") };
}

// The frame needs the session, which exists only once a request arrives, so
// it renders behind <Suspense>. The fallback is empty: the static shell holds
// nothing from the studio, not even its navigation.
//
// This boundary does not cover the pages on every navigation: moving between
// sections, the layout stays as it is and only the page renders again. Each
// page needs a boundary of its own, either its own <Suspense> or a
// loading.tsx (the dashboard's, in (overview)), or the navigation would wait
// for the server before showing anything.
export default function PanelLayout({ children }: LayoutProps<"/studio">) {
  return (
    <Suspense fallback={null}>
      <StudioFrame>{children}</StudioFrame>
    </Suspense>
  );
}

async function StudioFrame({ children }: { children: ReactNode }) {
  // getCurrentUser() runs once per request, however many components call it.
  const user = await getCurrentUser();

  // Without access, no frame: only the page, whose requireRole() sends the
  // visitor to sign in or answers 404. That 404 renders studio/not-found.tsx,
  // outside this group, so a reader never sees the studio's frame. The frame
  // only decides what to show; the pages protect.
  if (!user || !hasRole(user.role, "editor")) {
    return children;
  }

  // Client Components (the navigation, the menus) read their texts from this
  // provider, in the studio's language. Only the Studio messages are sent to
  // the browser.
  const messages = await getMessages({ locale });

  // ToastProvider: any page of the studio can show a toast, and it stays
  // on screen when the page changes, since the layout does not render again.
  return (
    <NextIntlClientProvider locale={locale} messages={{ Studio: messages.Studio }}>
      <ToastProvider>
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-muted/40 lg:block">
          <StudioSidebar role={user.role} />
        </aside>

        <div className="lg:pl-64">
          <StudioHeader user={user} />
          <main className="px-4 py-8 md:px-8">{children}</main>
        </div>
      </ToastProvider>
    </NextIntlClientProvider>
  );
}
