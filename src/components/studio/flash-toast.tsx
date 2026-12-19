"use client";

import { useEffect } from "react";
import { FLASH_COOKIE, type Flash } from "@/lib/studio/flash";
import { useToastManager } from "./ui/toast";

type FlashToastProps = {
  flash: Flash;
  // The notice's text, already translated by the page.
  message: string;
};

// Shows the notice a Server Action left in the flash cookie (see
// src/lib/studio/flash.ts), then deletes the cookie. Renders nothing itself:
// the toast appears in the studio's toast viewport.
//
// An effect, because both are side effects that belong to the browser and
// must run after rendering, not during it.
export function FlashToast({ flash, message }: FlashToastProps) {
  const { add } = useToastManager();

  useEffect(() => {
    // The cookie decides, not this component: the component also comes back
    // when Back restores the page, and React runs effects twice in
    // development. Without the cookie, the notice was already shown.
    if (!document.cookie.split("; ").includes(`${FLASH_COOKIE}=${flash}`)) {
      return;
    }

    add({ title: message });
    document.cookie = `${FLASH_COOKIE}=; Path=/studio; Max-Age=0; SameSite=Lax`;
  }, [add, flash, message]);

  return null;
}
