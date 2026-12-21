import { getFormatter, getTranslations } from "next-intl/server";
import { UserAvatar } from "@/components/auth/user-avatar";
import { siteConfig } from "@/config/site";
import type { StudioUser } from "@/lib/studio/user-list";

// The parts of a user that the table and the cards both show.

// Photo, name and email. The photo is decorative: the name is next to it.
export function UserIdentity({ user }: { user: StudioUser }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar name={user.name} email={user.email} image={user.image} />
      <div className="min-w-0">
        <p className="truncate font-medium">{user.name}</p>
        <p className="truncate text-muted-foreground">{user.email}</p>
      </div>
    </div>
  );
}

// The day they signed up, in the site's time zone.
export async function JoinedDate({ user }: { user: StudioUser }) {
  const format = await getFormatter({ locale: siteConfig.studioLocale });

  return (
    <time dateTime={user.createdAt.toISOString()}>
      {format.dateTime(user.createdAt, { day: "numeric", month: "short", year: "numeric" })}
    </time>
  );
}

// "hace 3 días", or a dash when there is no data (see StudioUser).
export async function LastSeen({ user, now }: { user: StudioUser; now: Date }) {
  const locale = siteConfig.studioLocale;
  const [t, format] = await Promise.all([
    getTranslations({ locale, namespace: "Studio.users.table" }),
    getFormatter({ locale }),
  ]);

  if (user.lastSeenAt === null) {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className="sr-only">{t("noData")}</span>
      </>
    );
  }

  return (
    <time dateTime={user.lastSeenAt.toISOString()}>
      {format.relativeTime(user.lastSeenAt, now)}
    </time>
  );
}
