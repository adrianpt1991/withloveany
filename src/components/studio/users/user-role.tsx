import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/studio/ui/badge";
import { siteConfig } from "@/config/site";
import type { StudioUser } from "@/lib/studio/user-list";
import { CloseSessionsButton } from "./close-sessions-button";
import { UserRoleControl } from "./user-role-control";

type UserCellProps = {
  user: StudioUser;
  // The admin looking at the list.
  currentUserId: string;
};

// A user's role in the list, and whether it can be changed here:
// - their own: shown, marked "Tú", with no select (another admin changes it);
// - a user of ADMIN_EMAILS: "Admin por configuración", with no select;
// - anyone else: the select and "Cambiar".
// These only decide what to show: changeUserRole checks the same rules on
// the server.
export async function UserRole({ user, currentUserId }: UserCellProps) {
  const locale = siteConfig.studioLocale;
  const [t, tRoles] = await Promise.all([
    getTranslations({ locale, namespace: "Studio.users" }),
    getTranslations({ locale, namespace: "Studio.roles" }),
  ]);

  if (user.id === currentUserId) {
    return (
      <span className="flex items-center gap-2">
        {tRoles(user.role)}
        <Badge variant="secondary">{t("you")}</Badge>
      </span>
    );
  }

  if (user.configuredAdmin) {
    return <Badge variant="outline">{t("configured")}</Badge>;
  }

  return (
    <UserRoleControl
      key={`${user.id}-${user.role}`}
      userId={user.id}
      name={user.name}
      role={user.role}
    />
  );
}

// "Cerrar sus sesiones", for anyone but the admin looking: their own are
// closed with "Salir".
export function UserSessions({ user, currentUserId }: UserCellProps) {
  if (user.id === currentUserId) {
    return null;
  }

  return (
    <CloseSessionsButton userId={user.id} name={user.name} activeSessions={user.activeSessions} />
  );
}
