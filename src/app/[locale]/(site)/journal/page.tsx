import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { PostGrid } from "@/components/content/post-grid";
import { Container } from "@/components/ui/container";
import { highlight } from "@/components/ui/highlight";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getPosts } from "@/lib/posts";

// /journal in English and /es/journal in Spanish.
function journalPath(locale: Locale) {
  return getPathname({ locale, href: "/journal" });
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Journal");

  return {
    title: t("metaTitle"),
    description: t("intro"),
    // The canonical URL has no query string, so any filtered view of the
    // journal points search engines to the full listing.
    alternates: {
      canonical: journalPath(locale),
      languages: {
        ...Object.fromEntries(
          routing.locales.map((otherLocale) => [otherLocale, journalPath(otherLocale)]),
        ),
        "x-default": journalPath(routing.defaultLocale),
      },
    },
  };
}

export default async function JournalPage() {
  const locale = await getLocale();
  const t = await getTranslations("Journal");
  const posts = await getPosts({ locale });

  return (
    <main className="pt-12 pb-20 md:pt-20 md:pb-28">
      <Container>
        <header className="mx-auto max-w-160 text-center">
          <h1 className="text-[2.625rem] md:text-6xl">{t.rich("title", { highlight })}</h1>
          <p className="mt-5 text-lg md:text-xl">{t("intro")}</p>
        </header>

        <PostGrid posts={posts} className="mt-12 md:mt-16" />
      </Container>
    </main>
  );
}
