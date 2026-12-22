import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { highlight } from "@/components/ui/highlight";
import { assertNewsletterEnv, getTurnstileSiteKey } from "@/lib/env";
import { NewsletterForm } from "./newsletter-form";

const TITLE_ID = "newsletter-title";

// The newsletter sign-up. Only the form is a Client Component: the title and
// the text stay on the server, which also reads Turnstile's site key and
// passes it down.
export async function NewsletterSignup() {
  const t = await getTranslations("Home.newsletter");
  assertNewsletterEnv();

  return (
    // The header and footer link to /#newsletter.
    <section id="newsletter" aria-labelledby={TITLE_ID} className="py-16 md:py-28">
      <Container className="flex flex-col items-center text-center">
        <h2 id={TITLE_ID} className="text-[2rem] md:text-[2.625rem]">
          {t.rich("title", { highlight })}
        </h2>

        <p className="mt-5 max-w-lg text-lg">{t("intro")}</p>

        <NewsletterForm turnstileSiteKey={getTurnstileSiteKey()} />
      </Container>
    </section>
  );
}
