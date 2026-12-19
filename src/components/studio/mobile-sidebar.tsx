"use client";

import { MenuIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Role } from "@/lib/auth/roles";
import { StudioSidebar } from "./studio-sidebar";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";

// Below lg, the sidebar becomes a panel that slides in from the left. Base
// UI's Dialog, under shadcn's Sheet, traps the focus inside it, closes it
// with Escape or a click outside and gives the focus back to the button.
//
// The panel is controlled: its state lives here, so that following a link
// can close it. The studio's layout does not render again on navigation, so
// the panel would otherwise stay open over the new page.
export function MobileSidebar({ role }: { role: Role }) {
  const t = useTranslations("Studio.nav");
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      {/* Base UI's `render` prop: the trigger renders as our Button, with its
          styles, instead of a plain <button>. */}
      <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" />}>
        <MenuIcon aria-hidden="true" />
        <span className="sr-only">{t("openMenu")}</span>
      </SheetTrigger>

      <SheetContent side="left" closeLabel={t("closeMenu")}>
        {/* A dialog needs a title for screen readers; the logo shows the
            studio's name to everyone else. */}
        <SheetTitle className="sr-only">{t("menu")}</SheetTitle>
        <StudioSidebar role={role} onNavigate={() => setIsOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
