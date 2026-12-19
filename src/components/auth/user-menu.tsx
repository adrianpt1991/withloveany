"use client";

import { useTranslations } from "next-intl";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";
import { hasRole, toRole } from "@/lib/auth/roles";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./user-avatar";
import { useSignInHref } from "./use-sign-in-href";
import { useSignOut } from "./use-sign-out";

// The same look as the header links. min-h-11 gives a 44 px touch area.
const textLinkStyles = eyebrowStyles(
  "inherit",
  "inline-flex min-h-11 items-center text-espresso transition-colors hover:text-accent",
);

const iconLinkStyles =
  "flex size-11 items-center justify-center text-espresso transition-colors hover:text-accent";

// The account corner of the header. The header is prerendered once for
// everyone, so the session is read here, in the browser: the static HTML
// holds the placeholder, and once the page loads, useSession() asks
// /api/auth/get-session and the menu shows "Sign in" or the reader's photo.
// It only shows or hides links: pages that need a session check it on the
// server.
export function UserMenu() {
  const { data: session, isPending } = authClient.useSession();
  const signInHref = useSignInHref();

  if (isPending) {
    return <UserMenuPlaceholder />;
  }

  if (!session) {
    return <SignInLinks href={signInHref} />;
  }

  return <AccountMenu user={session.user} />;
}

// Takes the place of the sign-in links without showing them, while the
// session loads: nobody sees a wrong state, and nothing moves when the real
// links appear. `invisible` also hides them from screen readers and the
// keyboard. Also the Suspense fallback of the header, so it must not call
// usePathname, which can suspend while prerendering.
export function UserMenuPlaceholder() {
  return <SignInLinks href="/sign-in" className="invisible" />;
}

type SignInLinksProps = {
  href: ComponentProps<typeof Link>["href"];
  className?: string;
};

// A text link from lg up; an account icon on smaller screens.
function SignInLinks({ href, className }: SignInLinksProps) {
  const t = useTranslations("Header");

  return (
    <div className={cn("flex items-center", className)}>
      <Link href={href} className={cn(textLinkStyles, "hidden lg:inline-flex")}>
        {t("signIn")}
      </Link>

      <Link href={href} aria-label={t("account")} className={cn(iconLinkStyles, "lg:hidden")}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeLinecap="round"
          aria-hidden="true"
          className="size-5.5"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
        </svg>
      </Link>
    </div>
  );
}

type AccountMenuProps = {
  user: { name: string; email: string; image?: string | null; role?: string | null };
};

// The photo opens a panel with the reader's name and their links. It follows
// the disclosure pattern (a button that shows and hides a list of links),
// which needs no arrow-key handling, unlike role="menu".
function AccountMenu({ user }: AccountMenuProps) {
  const t = useTranslations("Auth.userMenu");
  const signOut = useSignOut();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  // Only shows the link: /studio checks the role again on the server.
  const canOpenStudio = hasRole(toRole(user.role), "editor");

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close the panel when the route changes, e.g. after following "Account".
  // Adjusting state during render, as in MobileNav, avoids painting the new
  // page with the panel still open.
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
  }

  // While the panel is open: Escape closes it and returns focus to the photo,
  // and a click or tap anywhere outside closes it. The cleanup removes both
  // listeners when it closes.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  function handleSignOut() {
    setIsOpen(false);
    void signOut();
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      // Close when the keyboard focus leaves the panel, e.g. with Tab after
      // the last link.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={t("label")}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
        className={iconLinkStyles}
      >
        <UserAvatar name={user.name} email={user.email} image={user.image} />
      </button>

      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute top-full right-0 z-20 mt-2 w-64 border border-sand bg-ivory p-5 text-left"
      >
        <p className="truncate font-display text-lg leading-tight text-espresso">{user.name}</p>
        <p className="mt-1 truncate text-sm text-stone">{user.email}</p>

        <ul className="mt-4 border-t border-sand pt-2">
          <li>
            <Link href="/account" className={cn(textLinkStyles, "w-full")}>
              {t("account")}
            </Link>
          </li>
          {canOpenStudio && (
            <li>
              {/* /studio has no locale prefix, so not the next-intl Link,
                  which would turn it into /es/studio. */}
              <NextLink href="/studio" className={cn(textLinkStyles, "w-full")}>
                {t("studio")}
              </NextLink>
            </li>
          )}
          <li>
            <button
              type="button"
              onClick={handleSignOut}
              className={cn(textLinkStyles, "w-full cursor-pointer")}
            >
              {t("signOut")}
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}
