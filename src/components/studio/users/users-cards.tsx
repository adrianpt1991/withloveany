import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import type { StudioUser } from "@/lib/studio/user-list";
import { cn } from "@/lib/utils";
import { JoinedDate, LastSeen, UserIdentity } from "./user-details";
import { UserRole, UserSessions } from "./user-role";

type UsersCardsProps = {
  users: StudioUser[];
  currentUserId: string;
  now: Date;
  className?: string;
};

// The list of users below md, where the table's five columns do not fit:
// one card per user, with the same data and actions.
export async function UsersCards({ users, currentUserId, now, className }: UsersCardsProps) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.users.table",
  });

  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {users.map((user) => (
        <li key={user.id} className="flex flex-col gap-3 rounded-lg border p-4 text-sm">
          <UserIdentity user={user} />
          <UserRole user={user} currentUserId={currentUserId} />
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-muted-foreground">
            <dt>{t("createdAt")}</dt>
            <dd>
              <JoinedDate user={user} />
            </dd>
            <dt>{t("lastSeen")}</dt>
            <dd>
              <LastSeen user={user} now={now} />
            </dd>
          </dl>
          <div>
            <UserSessions user={user} currentUserId={currentUserId} />
          </div>
        </li>
      ))}
    </ul>
  );
}
