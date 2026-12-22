import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TranslationLink } from "@/components/article/translation-link";
import { Signature } from "@/components/content/signature";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { Link } from "@/i18n/navigation";
import { localizedPaths } from "@/lib/localized-paths";

// For the language switcher and the link below: the page has no hreflang
// links.
const PATHS = localizedPaths({ pathname: "/newsletter/confirmed" });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NewsletterConfirmed");

  // Only for people coming from the confirmation email.
  return {
    title: t("metaTitle"),
    robots: { index: false },
  };
}

// Where Buttondown sends new subscribers after they confirm their address
// (its setting "After confirming"). It is a plain static page: it reads
// nothing from the URL, so it cannot know or show who is visiting, and
// opening it by hand confirms nothing.
//
// Buttondown keeps one address for everyone, the English one, so the page
// links to its Spanish version.
export default async function NewsletterConfirmedPage() {
  const t = await getTranslations("NewsletterConfirmed");

  return (
    <main className="py-28 md:py-40">
      <CurrentPagePaths paths={PATHS} />
      <Container className="flex flex-col items-center text-center">
        <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>
        <h1 className="mt-6 text-5xl md:text-6xl">{t.rich("title", { highlight })}</h1>
        <p className="mt-6 max-w-lg text-lg">{t("intro")}</p>
        <p className="mt-4 max-w-lg text-lg">{t("invitation")}</p>

        <Signature className="mt-8" />

        {/* The localized Link keeps the /es prefix; ButtonLink uses next/link and would not. */}
        <div className="mt-12 flex flex-col gap-4 sm:flex-row">
          <Link href="/journal" className={buttonStyles("primary")}>
            {t("journal")}
          </Link>
          <Link href="/" className={buttonStyles("outline")}>
            {t("home")}
          </Link>
        </div>

        <TranslationLink paths={PATHS} className="mt-10" />
      </Container>
    </main>
  );
}
