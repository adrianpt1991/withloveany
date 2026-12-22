import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { localizedAlternates, localizedPaths } from "@/lib/localized-paths";

// The privacy policy. It describes what the code does, so a change in what
// data the site handles, in its cookies or in the services it uses has to
// reach the texts (Privacy in messages/) and this date.
const LAST_UPDATED = "2026-12-22";

const CONTROLLER_NAME = "Anay Rodriguez";
const CONTACT_EMAIL = "withloveany@gmail.com";

const PATHS = localizedPaths({ pathname: "/privacy" });

// The same underline as the links in an article's text.
const linkStyles =
  "underline decoration-brass underline-offset-4 transition-colors hover:text-accent";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Privacy");

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: localizedAlternates(locale, PATHS),
  };
}

export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");
  const format = await getFormatter();

  return (
    <main className="pt-12 pb-20 md:pt-20 md:pb-28">
      <CurrentPagePaths paths={PATHS} />
      <Container>
        <div className="mx-auto max-w-160">
          <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>
          <h1 className="mt-4 text-[2.625rem] md:text-6xl">{t.rich("title", { highlight })}</h1>
          <p className="mt-6 text-stone">
            {t.rich("updated", {
              // In UTC, as LAST_UPDATED is read: the day never shifts.
              date: () => (
                <time dateTime={LAST_UPDATED}>
                  {format.dateTime(new Date(LAST_UPDATED), { dateStyle: "long", timeZone: "UTC" })}
                </time>
              ),
            })}
          </p>

          <div className="text-[1.0625rem] leading-[1.75] md:text-[1.1875rem]">
            <Section title={t("summary.title")}>
              <List>
                <li>{t("summary.reading")}</li>
                <li>{t("summary.noAds")}</li>
                <li>{t("summary.optional")}</li>
              </List>
            </Section>

            <Section title={t("controller.title")}>
              <p>
                {t.rich("controller.body", {
                  name: CONTROLLER_NAME,
                  email: CONTACT_EMAIL,
                  contact: contactLink,
                })}
              </p>
            </Section>

            <Section title={t("visiting.title")}>
              <p>{t("visiting.body")}</p>
            </Section>

            <Section title={t("newsletter.title")}>
              <p>{t("newsletter.data")}</p>
              <p>{t("newsletter.consent")}</p>
              <p>{t("newsletter.turnstile")}</p>
            </Section>

            <Section title={t("account.title")}>
              <p>{t("account.intro")}</p>
              <List>
                <li>{t("account.profile")}</li>
                <li>{t("account.role")}</li>
                <li>{t("account.tokens")}</li>
                <li>{t("account.sessions")}</li>
              </List>
              <p>{t("account.why")}</p>
            </Section>

            <Section title={t("videos.title")}>
              <p>{t("videos.body")}</p>
            </Section>

            <Section title={t("cookies.title")}>
              <p>{t("cookies.intro")}</p>
              <List>
                <li>{t.rich("cookies.session", { strong })}</li>
                <li>{t.rich("cookies.signIn", { strong })}</li>
                <li>{t.rich("cookies.notice", { strong })}</li>
              </List>
            </Section>

            <Section title={t("sharing.title")}>
              <p>{t("sharing.intro")}</p>
              <List>
                <li>
                  {t.rich("sharing.vercel", {
                    link: linkTo("https://vercel.com/legal/privacy-policy"),
                  })}
                </li>
                <li>
                  {t.rich("sharing.neon", { link: linkTo("https://neon.com/privacy-policy") })}
                </li>
                <li>
                  {t.rich("sharing.google", {
                    link: linkTo("https://policies.google.com/privacy"),
                  })}
                </li>
                <li>
                  {t.rich("sharing.buttondown", {
                    link: linkTo("https://buttondown.com/legal/privacy"),
                  })}
                </li>
                <li>
                  {t.rich("sharing.cloudflare", {
                    link: linkTo("https://www.cloudflare.com/turnstile-privacy-policy/"),
                  })}
                </li>
              </List>
              <p>{t("sharing.transfer")}</p>
            </Section>

            <Section title={t("retention.title")}>
              <List>
                <li>{t.rich("retention.account", { strong })}</li>
                <li>{t.rich("retention.sessions", { strong })}</li>
                <li>{t.rich("retention.newsletter", { strong })}</li>
                <li>{t.rich("retention.logs", { strong })}</li>
                <li>{t.rich("retention.copies", { strong })}</li>
              </List>
            </Section>

            <Section title={t("rights.title")}>
              <p>{t("rights.intro")}</p>
              <List>
                <li>{t("rights.access")}</li>
                <li>{t("rights.correct")}</li>
                <li>{t("rights.delete")}</li>
                <li>{t("rights.limit")}</li>
                <li>{t("rights.withdraw")}</li>
              </List>
              <p>{t("rights.complaint")}</p>
            </Section>

            <Section title={t("deletion.title")}>
              <List>
                <li>
                  {t.rich("deletion.newsletter", {
                    strong,
                    email: CONTACT_EMAIL,
                    contact: contactLink,
                  })}
                </li>
                <li>
                  {t.rich("deletion.account", {
                    strong,
                    email: CONTACT_EMAIL,
                    contact: contactLink,
                  })}
                </li>
              </List>
              <p>
                {t.rich("deletion.google", {
                  link: linkTo("https://myaccount.google.com/connections"),
                })}
              </p>
              <p>{t("deletion.reply")}</p>
            </Section>

            <Section title={t("changes.title")}>
              <p>{t("changes.body")}</p>
            </Section>
          </div>
        </div>
      </Container>
    </main>
  );
}

// Headings and lists look like those of an article (rich-text.tsx).
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 space-y-6">
      <h2 className="text-[1.75rem] leading-[1.15] md:text-4xl">{title}</h2>
      {children}
    </section>
  );
}

function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-3 pl-6 marker:text-oak">{children}</ul>;
}

// The tags of the texts, for t.rich.

function strong(chunks: ReactNode) {
  return <strong>{chunks}</strong>;
}

function contactLink(chunks: ReactNode) {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className={`${linkStyles} wrap-anywhere`}>
      {chunks}
    </a>
  );
}

// Each text links to a different page, so this returns the tag's function.
function linkTo(href: string) {
  return function link(chunks: ReactNode) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={linkStyles}>
        {chunks}
      </a>
    );
  };
}
