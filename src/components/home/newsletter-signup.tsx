import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { highlight } from "@/components/ui/highlight";

const TITLE_ID = "newsletter-title";
const EMAIL_ID = "newsletter-email";
const NOTE_ID = "newsletter-note";

// The newsletter sign-up, still closed. There is no <form> yet: until
// sign-ups open, a form would send the address nowhere, or into the URL. The
// button is disabled, and the note says why. A disabled button cannot take
// focus, so the note also describes the field, where keyboard and screen
// reader users arrive.
export async function NewsletterSignup() {
  const t = await getTranslations("Home.newsletter");

  return (
    // The header and footer link to /#newsletter.
    <section id="newsletter" aria-labelledby={TITLE_ID} className="py-16 md:py-28">
      <Container className="flex flex-col items-center text-center">
        <h2 id={TITLE_ID} className="text-[2rem] md:text-[2.625rem]">
          {t.rich("title", { highlight })}
        </h2>

        <p className="mt-5 max-w-lg text-lg">{t("intro")}</p>

        <div className="mt-8 flex w-full max-w-lg flex-col gap-3 sm:flex-row">
          <label htmlFor={EMAIL_ID} className="sr-only">
            {t("emailLabel")}
          </label>
          <input
            id={EMAIL_ID}
            type="email"
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
            aria-describedby={NOTE_ID}
            className="min-h-12 w-full min-w-0 flex-1 border border-brass/50 bg-ivory px-4 text-base text-espresso transition-colors placeholder:text-stone hover:border-espresso"
          />
          <Button variant="primary" disabled aria-describedby={NOTE_ID}>
            {t("subscribe")}
          </Button>
        </div>

        <p id={NOTE_ID} className="mt-4 text-sm text-stone">
          {t("comingSoon")}
        </p>
      </Container>
    </section>
  );
}
