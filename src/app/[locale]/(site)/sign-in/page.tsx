import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import {
  GoogleSignInButton,
  GoogleSignInButtonPlaceholder,
} from "@/components/auth/google-sign-in-button";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { getPathname, Link } from "@/i18n/navigation";
import { safeCallbackUrl } from "@/lib/auth/callback-url";
import { localizedPaths } from "@/lib/localized-paths";

// For the language switcher only: the page has no hreflang links.
const PATHS = localizedPaths({ pathname: "/sign-in" });

// The same underline as the links in an article's text.
const linkStyles =
  "underline decoration-brass underline-offset-4 transition-colors hover:text-accent";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.signIn");

  // Nothing here for search engines.
  return {
    title: t("metaTitle"),
    robots: { index: false },
  };
}

// Everything but the button is prerendered. The button needs the query
// string (where to return, and whether the last sign-in failed), which only
// exists once a request arrives, so it is read inside <Suspense>: the static
// shell holds a disabled copy, and the real one streams in with the response.
export default async function SignInPage({ searchParams }: PageProps<"/[locale]/sign-in">) {
  const t = await getTranslations("Auth.signIn");

  return (
    <main className="py-28 md:py-40">
      <CurrentPagePaths paths={PATHS} />
      <Container className="flex flex-col items-center text-center">
        <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>
        <h1 className="mt-6 text-5xl md:text-6xl">{t.rich("title", { highlight })}</h1>
        <p className="mt-6 max-w-md text-lg">{t("intro")}</p>

        <div className="mt-12">
          <Suspense fallback={<GoogleSignInButtonPlaceholder />}>
            <SignInButton searchParams={searchParams} />
          </Suspense>
        </div>

        <p className="mt-4 max-w-sm text-sm">
          {t.rich("privacy", {
            link: (chunks: ReactNode) => (
              <Link href="/privacy" className={linkStyles}>
                {chunks}
              </Link>
            ),
          })}
        </p>
      </Container>
    </main>
  );
}

type SignInButtonProps = {
  searchParams: PageProps<"/[locale]/sign-in">["searchParams"];
};

async function SignInButton({ searchParams }: SignInButtonProps) {
  const { callbackUrl, error } = await searchParams;
  const locale = await getLocale();

  // Checked here, on the server, before it reaches the browser. Without a
  // valid one, the reader returns to the home page in their language.
  const safeUrl = safeCallbackUrl(callbackUrl);
  const returnTo = safeUrl === "/" ? getPathname({ locale, href: "/" }) : safeUrl;

  // A failed sign-in comes back here, keeping where to return; Better Auth
  // adds &error=… to it.
  const errorCallbackUrl = getPathname({
    locale,
    href: safeUrl === "/" ? "/sign-in" : { pathname: "/sign-in", query: { callbackUrl: safeUrl } },
  });

  return (
    <GoogleSignInButton
      callbackUrl={returnTo}
      errorCallbackUrl={errorCallbackUrl}
      hasError={error !== undefined}
    />
  );
}
