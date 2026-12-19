import { useTranslations } from "next-intl";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";

// The body of the 404 page, for the site and for the studio: to a reader,
// /studio looks like any other missing page.
export function NotFoundContent() {
  const t = useTranslations("NotFound");

  return (
    <main className="py-28 md:py-40">
      <Container className="flex flex-col items-center text-center">
        <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>

        <h1 className="mt-6 text-5xl md:text-6xl">
          {t.rich("title", {
            highlight: (chunks) => (
              <span className="font-script text-6xl font-normal text-accent md:text-8xl">
                {chunks}
              </span>
            ),
          })}
        </h1>

        <p className="mt-6 max-w-md text-lg">{t("description")}</p>

        {/* The localized Link keeps the /es prefix; ButtonLink uses next/link and would not. */}
        <div className="mt-12 flex flex-col gap-4 sm:flex-row">
          <Link href="/" className={buttonStyles("primary")}>
            {t("home")}
          </Link>
          <Link href="/journal" className={buttonStyles("outline")}>
            {t("journal")}
          </Link>
        </div>
      </Container>
    </main>
  );
}
