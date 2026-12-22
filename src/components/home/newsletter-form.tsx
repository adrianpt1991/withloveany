"use client";

import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useActionState, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { signUpForNewsletter } from "@/lib/newsletter/signup-action";
import { cn } from "@/lib/utils";
import { HONEYPOT_FIELD } from "@/lib/validation/newsletter";
import { TurnstileWidget } from "./turnstile-widget";

// The same underline as the links in an article's text.
const linkStyles =
  "underline decoration-brass underline-offset-4 transition-colors hover:text-accent";

// The newsletter sign-up form, sent to the signUpForNewsletter Server Action.
//
// The field is native and uncontrolled, as in the studio's forms. After each
// action, React resets the form to its defaults: the address just sent if
// something was wrong with it, or an empty field after a sign-up.
export function NewsletterForm({ turnstileSiteKey }: { turnstileSiteKey: string }) {
  const t = useTranslations("Home.newsletter");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(signUpForNewsletter, null);
  const { ref, isNear, markAsNear } = useIsNear();
  const id = useId();

  const error = state?.status === "error" ? state.error : null;
  const isEmailError = error === "emailRequired" || error === "emailInvalid";

  return (
    <form
      ref={ref}
      action={formAction}
      // Our messages, in the page's language, instead of the browser's.
      noValidate
      onFocus={markAsNear}
      className="mt-8 w-full max-w-lg"
    >
      <input type="hidden" name="locale" value={locale} />

      {/* The trap for bots (see HONEYPOT_FIELD). Off the screen, out of the
          tab order and hidden from screen readers. Not type="hidden", which
          bots know to leave alone. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor={`${id}-website`}>{t("honeypotLabel")}</label>
        <input
          id={`${id}-website`}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          {t("emailLabel")}
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state?.status === "error" ? state.email : ""}
          placeholder={t("emailPlaceholder")}
          aria-invalid={isEmailError ? true : undefined}
          aria-describedby={isEmailError ? `${id}-status ${id}-note` : `${id}-note`}
          className="min-h-12 w-full min-w-0 flex-1 border border-stone/70 bg-ivory px-4 text-base text-espresso transition-colors placeholder:text-stone hover:border-espresso aria-invalid:border-burgundy"
        />
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? t("sending") : t("subscribe")}
        </Button>
      </div>

      {/* Always here, so that nothing moves when the widget loads. */}
      <div className="mt-3">
        {isNear && <TurnstileWidget siteKey={turnstileSiteKey} attempt={state} />}
      </div>

      {/* Always in the page: screen readers announce what changes inside a
          live region, but not a region that appears with its text. Empty
          while sending, so the same error twice is announced twice. */}
      <p
        id={`${id}-status`}
        role="status"
        className={cn("mt-1 min-h-7", error ? "text-burgundy" : "text-espresso")}
      >
        {!pending && state?.status === "success" && t("success")}
        {!pending && error && t(`errors.${error}`)}
      </p>

      <p id={`${id}-note`} className="mt-2 text-sm text-stone">
        {t.rich("note", {
          privacy: (chunks: ReactNode) => (
            <Link href="/privacy" className={linkStyles}>
              {chunks}
            </Link>
          ),
        })}
      </p>
    </form>
  );
}

// Whether the form is about to be used: it is less than 400 px away from the
// screen, or it has the focus. Most visitors of the home page never get this
// far, and do not download Turnstile's script.
//
// IntersectionObserver is the browser's own way to know what is on screen,
// without listening to every scroll.
function useIsNear() {
  const ref = useRef<HTMLFormElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (isNear || !ref.current) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNear(true);
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [isNear]);

  return { ref, isNear, markAsNear: () => setIsNear(true) };
}
