import { getTranslations } from "next-intl/server";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/studio/ui/table";
import { siteConfig } from "@/config/site";
import type { StudioUser } from "@/lib/studio/user-list";
import { JoinedDate, LastSeen, UserIdentity } from "./user-details";
import { UserRole, UserSessions } from "./user-role";

type UsersTableProps = {
  users: StudioUser[];
  // The admin looking at the list.
  currentUserId: string;
  // The reference for "hace 3 días", read by the page once the request is
  // known.
  now: Date;
  className?: string;
};

// The list of users from md up: one row per user. Below md, the page shows
// UsersCards instead.
export async function UsersTable({ users, currentUserId, now, className }: UsersTableProps) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.users.table",
  });

  return (
    <Table className={className}>
      <TableCaption className="sr-only">{t("caption")}</TableCaption>

      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>{t("user")}</TableHead>
          <TableHead>{t("role")}</TableHead>
          <TableHead>{t("createdAt")}</TableHead>
          <TableHead>{t("lastSeen")}</TableHead>
          <TableHead>{t("actions")}</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            {/* w-full with max-w-0: the user takes the room the other
                columns leave, and a long name or email is cut. */}
            <TableCell className="w-full max-w-0 py-3">
              <UserIdentity user={user} />
            </TableCell>
            <TableCell>
              <UserRole user={user} currentUserId={currentUserId} />
            </TableCell>
            <TableCell className="text-muted-foreground">
              <JoinedDate user={user} />
            </TableCell>
            <TableCell className="text-muted-foreground">
              <LastSeen user={user} now={now} />
            </TableCell>
            <TableCell>
              <UserSessions user={user} currentUserId={currentUserId} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
