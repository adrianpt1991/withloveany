"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useSignOut } from "@/components/auth/use-sign-out";
import { Button } from "@/components/ui/button";

// The only part of the account page that runs in the browser: signing out
// needs a click handler. On success the page refreshes, and its server check
// sends the reader to sign in.
export function SignOutButton({ className }: { className?: string }) {
  const t = useTranslations("Account");
  const signOut = useSignOut();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleClick() {
    setIsSigningOut(true);
    // Stays disabled while the page changes; enabled again only if it failed.
    if (!(await signOut())) {
      setIsSigningOut(false);
    }
  }

  return (
    <Button variant="outline" onClick={handleClick} disabled={isSigningOut} className={className}>
      {isSigningOut ? t("signingOut") : t("signOut")}
    </Button>
  );
}
