"use client";

import { LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { UserAvatar } from "@/components/auth/user-avatar";
import { useSignOut } from "@/components/auth/use-sign-out";
import type { CurrentUser } from "@/lib/auth/session";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

type StudioUserMenuProps = {
  user: Pick<CurrentUser, "name" | "email" | "image" | "role">;
};

// The signed-in user in the header: their photo opens a menu with their name,
// their role and "Sign out". Base UI's Menu gives it the menu pattern:
// arrow keys move between items, Escape closes it.
export function StudioUserMenu({ user }: StudioUserMenuProps) {
  const t = useTranslations("Studio");
  // Signs out and refreshes the page; the page's server check then sends
  // the visitor to sign in, as on the account page.
  const signOut = useSignOut();

  return (
    <DropdownMenu>
      {/* The name is the button's accessible name; on small screens only
          screen readers get it. */}
      <DropdownMenuTrigger render={<Button variant="ghost" className="h-10 gap-2 px-1.5" />}>
        <UserAvatar name={user.name} email={user.email} image={user.image} />
        <span className="sr-only max-w-40 truncate sm:not-sr-only">{user.name}</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-3 px-2 py-2 text-sm text-foreground">
            <UserAvatar name={user.name} email={user.email} image={user.image} />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{user.name}</span>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {t(`roles.${user.role}`)}
              </span>
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => void signOut()}>
            <LogOutIcon aria-hidden="true" />
            {t("userMenu.signOut")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
