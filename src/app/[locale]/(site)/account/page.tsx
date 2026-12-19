import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AccountProfile, AccountProfileSkeleton } from "@/components/account/account-profile";
import { SavedStories } from "@/components/account/saved-stories";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { getPathname } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth/session";
import { localizedPaths } from "@/lib/localized-paths";

// For the language switcher only: the page has no hreflang links.
const PATHS = localizedPaths({ pathname: "/account" });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");

  // Private: nothing here for search engines.
  return {
    title: t("metaTitle"),
    robots: { index: false },
  };
}

// The title and the saved stories hold nothing personal, so they are
// prerendered. Only the profile needs the session, which exists once a
// request arrives: it is read inside <Suspense>, and the static shell holds
// a skeleton in its place.
export default async function AccountPage() {
  const t = await getTranslations("Account");

  return (
    <main className="pt-20 pb-24 md:pt-28 md:pb-32">
      <CurrentPagePaths paths={PATHS} />
      <Container className="flex flex-col items-center text-center">
        <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>
        <h1 className="mt-6 text-5xl md:text-6xl">{t.rich("title", { highlight })}</h1>

        <div className="mt-12 flex w-full justify-center">
          <Suspense fallback={<AccountProfileSkeleton />}>
            <Profile />
          </Suspense>
        </div>
      </Container>

      <Container>
        <SavedStories className="mt-20 pt-16 md:mt-28 md:pt-20" />
      </Container>
    </main>
  );
}

// The real protection of this page: requireUser() reads the session on the
// server and, without one, sends the visitor to sign in and back here.
async function Profile() {
  const locale = await getLocale();
  const user = await requireUser(getPathname({ locale, href: "/account" }));

  return <AccountProfile user={user} />;
}
