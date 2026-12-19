import { useTranslations } from "next-intl";
import { UserAvatar } from "@/components/auth/user-avatar";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import type { CurrentUser } from "@/lib/auth/session";
import { SignOutButton } from "./sign-out-button";

const labelStyles = eyebrowStyles("muted");

// The signed-in user's photo, name, email and role, with the sign-out button.
// A Server Component: only the button inside it runs in the browser.
export function AccountProfile({ user }: { user: CurrentUser }) {
  const t = useTranslations("Account");

  return (
    <div className="flex w-full max-w-lg flex-col items-center">
      <UserAvatar size="large" name={user.name} email={user.email} image={user.image} />
      <p className="mt-5 font-display text-3xl leading-tight wrap-break-word text-espresso">
        {user.name}
      </p>

      {/* A description list: each label (dt) names the value (dd) after it. */}
      <dl className="mt-8 grid w-full gap-6 border-y border-sand py-6 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className={labelStyles}>{t("profile.email")}</dt>
          {/* Long addresses break anywhere rather than overflow on a phone. */}
          <dd className="mt-2 text-lg wrap-anywhere">{user.email}</dd>
        </div>
        <div className="min-w-0">
          <dt className={labelStyles}>{t("profile.role")}</dt>
          <dd className="mt-2 text-lg">{t(`roles.${user.role}`)}</dd>
        </div>
      </dl>

      <SignOutButton className="mt-8" />
    </div>
  );
}

// The same shape while the session is read, so nothing moves when the profile
// arrives. It holds no data, so it can be part of the static shell.
export function AccountProfileSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex w-full max-w-lg flex-col items-center motion-safe:animate-pulse"
    >
      <div className="size-24 rounded-full bg-linen" />
      <div className="mt-5 flex h-9 items-center">
        <div className="h-6 w-48 bg-linen" />
      </div>

      <div className="mt-8 grid w-full gap-6 border-y border-sand py-6 sm:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="flex flex-col items-center">
            <div className="h-3 w-16 bg-linen" />
            <div className="mt-3 h-5 w-40 bg-linen" />
          </div>
        ))}
      </div>

      <div className="mt-8 h-12 w-40 bg-linen" />
    </div>
  );
}
