import { ExternalLinkIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/studio/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/studio/ui/card";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const BUTTONDOWN_EMAILS_URL = "https://buttondown.com/emails";
const BUTTONDOWN_SUBSCRIBERS_URL = "https://buttondown.com/subscribers";

// In the order of the sending. Each one is a key of Studio.newsletter.steps.
const STEPS = ["choose", "create", "write", "sign", "test", "publish"] as const;

// How the newsletter works: it is written and sent in Buttondown, where its
// subscribers live, so this section is only a guide with links to it. The
// names of Buttondown's buttons stay in English, as its panel shows them.
export async function NewsletterGuide() {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.newsletter",
  });
  // A name on Buttondown's screen: <ui>Publish</ui>.
  const ui = (chunks: ReactNode) => (
    <strong lang="en" className="font-medium">
      {chunks}
    </strong>
  );

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
        <div className="flex flex-wrap gap-2">
          <ExternalLink href={BUTTONDOWN_EMAILS_URL} variant="default" newTab={t("newTab")}>
            {t("open")}
          </ExternalLink>
          <ExternalLink href={BUTTONDOWN_SUBSCRIBERS_URL} variant="outline" newTab={t("newTab")}>
            {t("subscribers")}
          </ExternalLink>
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-base">{t("stepsTitle")}</h2>
          <CardDescription>{t("stepsDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="flex list-decimal flex-col gap-4 pl-5 marker:text-muted-foreground">
            {STEPS.map((step) => (
              <li key={step} className="pl-1">
                <h3 className="text-sm font-medium">{t(`steps.${step}.title`)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t.rich(`steps.${step}.text`, { ui })}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base">{t("limitTitle")}</h2>
          <CardDescription>{t("limitText")}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

function ExternalLink({
  href,
  variant,
  newTab,
  children,
}: {
  href: string;
  variant: "default" | "outline";
  // "(opens in a new tab)", for screen readers.
  newTab: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      // cn() drops the base's transparent border, which would hide the outline.
      className={cn(buttonVariants({ variant }))}
    >
      <ExternalLinkIcon aria-hidden="true" />
      {children}
      <span className="sr-only">{newTab}</span>
    </a>
  );
}
