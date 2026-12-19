import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { requireRole } from "@/lib/auth/session";

// No title of its own: a reader who opens /studio gets the 404 page, which
// should not be called "Studio".
//
// The static shell is empty, the same for everyone: the content streams in
// only after requireRole() has checked the session and the role on the
// server.
export default function StudioPage() {
  return (
    <Suspense fallback={null}>
      <StudioHome />
    </Suspense>
  );
}

// A placeholder until the studio is built (phase 3).
async function StudioHome() {
  const user = await requireRole("editor", "/studio");
  const t = await getTranslations("Studio.comingSoon");

  return (
    <main className="py-28 md:py-40">
      <Container className="flex flex-col items-center text-center">
        <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>
        <h1 className="mt-6 text-5xl md:text-6xl">{t.rich("title", { highlight })}</h1>
        <p className="mt-6 max-w-md text-lg">{t("greeting", { name: user.name })}</p>

        {/* next/link: the studio has no language prefix, and "/" is the site
            in its default language. */}
        <ButtonLink href="/" variant="outline" className="mt-12">
          {t("backToSite")}
        </ButtonLink>
      </Container>
    </main>
  );
}
