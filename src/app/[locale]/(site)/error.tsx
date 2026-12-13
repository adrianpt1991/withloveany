"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { Link } from "@/i18n/navigation";

type ErrorPageProps = {
  // Errors from Server Components arrive as an Error with a generic message
  // and a `digest` that matches the server logs; values thrown in Client
  // Components arrive as they are.
  error: unknown;
  // Fetches the failed segment from the server again and renders it.
  retry: () => void;
};

// Replaces any public page that throws while rendering. It lives in the
// (site) group, below its layout, so the header and footer stay in place.
// Error boundaries must be Client Components: React catches the error in the
// browser too, and the retry button needs an onClick handler.
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  const t = useTranslations("Error");

  // Logs the error in the browser console. In production, its digest points
  // to the full error in Vercel's logs.
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="py-28 md:py-40">
      <Container className="flex flex-col items-center text-center">
        <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>

        <h1 className="mt-6 text-5xl md:text-6xl">{t.rich("title", { highlight })}</h1>

        <p className="mt-6 max-w-md text-lg">{t("description")}</p>

        <div className="mt-12 flex flex-col gap-4 sm:flex-row">
          <Button variant="primary" onClick={() => retry()}>
            {t("retry")}
          </Button>
          {/* The localized Link keeps the /es prefix; ButtonLink uses next/link and would not. */}
          <Link href="/" className={buttonStyles("outline")}>
            {t("home")}
          </Link>
        </div>
      </Container>
    </main>
  );
}
