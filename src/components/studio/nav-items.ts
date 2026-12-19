import {
  FileTextIcon,
  ImageIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  MailIcon,
  MessageSquareIcon,
  SettingsIcon,
  TagsIcon,
  UsersIcon,
} from "lucide-react";
import { hasRole, type Role } from "@/lib/auth/roles";

export type StudioNavItem = {
  href: string;
  // A key of the Studio.nav messages.
  label:
    "dashboard" | "posts" | "media" | "comments" | "taxonomy" | "newsletter" | "users" | "settings";
  // The least role that sees the link. Hiding a link is only a convenience:
  // each page checks the role itself with requireRole().
  minimum: Exclude<Role, "reader">;
  icon: LucideIcon;
};

// The sections of the studio, in the order of the sidebar.
const NAV_ITEMS: StudioNavItem[] = [
  { href: "/studio", label: "dashboard", minimum: "editor", icon: LayoutDashboardIcon },
  { href: "/studio/posts", label: "posts", minimum: "editor", icon: FileTextIcon },
  { href: "/studio/media", label: "media", minimum: "editor", icon: ImageIcon },
  { href: "/studio/comments", label: "comments", minimum: "editor", icon: MessageSquareIcon },
  { href: "/studio/taxonomy", label: "taxonomy", minimum: "editor", icon: TagsIcon },
  { href: "/studio/newsletter", label: "newsletter", minimum: "admin", icon: MailIcon },
  { href: "/studio/users", label: "users", minimum: "admin", icon: UsersIcon },
  { href: "/studio/settings", label: "settings", minimum: "admin", icon: SettingsIcon },
];

// The sections a role sees in the navigation.
export function getNavItems(role: Role): StudioNavItem[] {
  return NAV_ITEMS.filter((item) => hasRole(role, item.minimum));
}

// Whether the current path is in the section at `href`. The dashboard only
// on /studio itself; the others also on their subpaths, so /studio/posts/123
// is in Articles.
export function isActive(pathname: string, href: string): boolean {
  if (href === "/studio") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

// The section the current path is in, for the header's title.
export function findSection(pathname: string): StudioNavItem | undefined {
  return NAV_ITEMS.find((item) => isActive(pathname, item.href));
}
