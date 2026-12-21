"use client";

import { useTranslations } from "next-intl";
import NextLink from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSignInHref } from "@/components/auth/use-sign-in-href";
import { useSignOut } from "@/components/auth/use-sign-out";
import { Container } from "@/components/ui/container";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { Link, usePathname } from "@/i18n/navigation";
import { hasRole, toRole } from "@/lib/auth/roles";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
// Only the type: `import type` is erased when compiling, so the server-only
// module never reaches the browser.
import type { NavItem } from "./nav-items";

const MENU_ID = "mobile-menu";

const iconButtonStyles =
  "flex size-11 items-center justify-center text-espresso transition-colors hover:text-accent";

// min-h-11 gives each link a 44 px touch area without changing how it looks.
const secondaryLinkStyles = eyebrowStyles(
  "inherit",
  "inline-flex min-h-11 items-center text-espresso transition-colors hover:text-accent",
);

type MobileNavProps = {
  items: NavItem[];
  // The EN · ES switcher, while the site settings publish Spanish.
  showLanguageSwitcher: boolean;
};

export function MobileNav({ items, showLanguageSwitcher }: MobileNavProps) {
  const t = useTranslations("Header");
  const tAccount = useTranslations("Auth.userMenu");
  const [isOpen, setIsOpen] = useState(false);

  // The menu opens after the page has loaded, so the session is usually
  // known by then; while it loads, the menu offers "Sign in".
  const { data: session } = authClient.useSession();
  // Only shows the link: /studio checks the role again on the server.
  const canOpenStudio = session !== null && hasRole(toRole(session.user.role), "editor");
  const signInHref = useSignInHref();
  const signOut = useSignOut();

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Close the menu when the route changes (e.g. with the browser's back button).
  // Adjusting state during render, instead of in an effect, avoids painting
  // the new page with the menu still open.
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
  }

  // While the menu is open: show the modal dialog, move focus into it and lock
  // page scroll. The cleanup undoes all of it when the menu closes or unmounts.
  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    const button = buttonRef.current;

    dialog?.showModal();
    firstLinkRef.current?.focus();
    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();
      document.body.style.overflow = "";
      // Safari does not focus buttons on click, so the dialog's native focus
      // restore would leave focus on the body.
      button?.focus();
    };
  }, [isOpen]);

  function openMenu() {
    setIsOpen(true);
  }

  function closeMenu() {
    setIsOpen(false);
  }

  function handleSignOut() {
    closeMenu();
    void signOut();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={t("openMenu")}
        aria-expanded={isOpen}
        aria-controls={MENU_ID}
        onClick={openMenu}
        className={cn(iconButtonStyles, "lg:hidden")}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeLinecap="round"
          aria-hidden="true"
          className="size-5.5"
        >
          <path d="M3 7h18M3 12h18M3 17h18" />
        </svg>
      </button>

      {/* No display utilities (flex, grid) on the dialog itself: they would
          override the browser's display: none while it is closed. */}
      <dialog
        ref={dialogRef}
        id={MENU_ID}
        aria-label={t("menu")}
        onClose={closeMenu}
        className="size-full max-h-none max-w-none bg-ivory text-espresso"
      >
        <div className="border-b border-sand">
          <Container className="grid h-19 grid-cols-[1fr_auto_1fr] items-center">
            <div className="flex items-center">
              <button
                type="button"
                aria-label={t("closeMenu")}
                onClick={closeMenu}
                className={iconButtonStyles}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.25}
                  strokeLinecap="round"
                  aria-hidden="true"
                  className="size-5.5"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <Link href="/" onClick={closeMenu} className="flex flex-col items-center">
              <Logo />
            </Link>
          </Container>
        </div>

        <Container className="py-8">
          <nav aria-label={t("mainNav")}>
            <ul className="divide-y divide-sand">
              {items.map((item, index) => (
                <li key={item.label}>
                  <Link
                    ref={index === 0 ? firstLinkRef : undefined}
                    href={item.href}
                    onClick={closeMenu}
                    className="block py-4 font-display text-[32px] leading-tight text-espresso transition-colors hover:text-accent"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Wraps when the four links of an editor do not fit on one line. */}
          <div className="mt-7 flex flex-wrap gap-x-8">
            <Link
              href={{ pathname: "/", hash: "newsletter" }}
              onClick={closeMenu}
              className={secondaryLinkStyles}
            >
              {t("newsletter")}
            </Link>
            {session ? (
              <>
                <Link href="/account" onClick={closeMenu} className={secondaryLinkStyles}>
                  {tAccount("account")}
                </Link>
                {canOpenStudio && (
                  // /studio has no locale prefix: see the user menu.
                  <NextLink href="/studio" onClick={closeMenu} className={secondaryLinkStyles}>
                    {tAccount("studio")}
                  </NextLink>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={cn(secondaryLinkStyles, "cursor-pointer")}
                >
                  {tAccount("signOut")}
                </button>
              </>
            ) : (
              <Link href={signInHref} onClick={closeMenu} className={secondaryLinkStyles}>
                {t("signIn")}
              </Link>
            )}
          </div>

          {/* Closes the menu itself: next-intl's usePathname leaves out the
              locale prefix, so /about and /es/about look like the same route
              to the effect that closes it on navigation. */}
          {showLanguageSwitcher && <LanguageSwitcher onClick={closeMenu} className="mt-7" />}
        </Container>
      </dialog>
    </>
  );
}
