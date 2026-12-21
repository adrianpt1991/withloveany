import { SearchIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Form from "next/form";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/studio/ui/button";
import { Input } from "@/components/studio/ui/input";
import { siteConfig } from "@/config/site";
import type { Role } from "@/lib/auth/roles";
import { MAX_QUERY_LENGTH } from "@/lib/studio/post-list";
import { userListHref } from "@/lib/studio/user-list";
import { cn } from "@/lib/utils";

const INPUT_ID = "user-search";

type UserSearchProps = {
  role?: Role;
  query?: string;
  className?: string;
};

// The search by name or email, a GET form as in the list of articles
// (PostSearch): it goes to /studio/users?q=…, keeping the role's tab in a
// hidden field and starting on page 1.
export async function UserSearch({ role, query, className }: UserSearchProps) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.users.search",
  });

  return (
    <Form
      action="/studio/users"
      role="search"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {role && <input type="hidden" name="role" value={role} />}

      <label htmlFor={INPUT_ID} className="sr-only">
        {t("label")}
      </label>
      <div className="relative w-full sm:w-72">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        {/* The key mounts a new field whenever the search in the URL changes
            another way, such as "Borrar búsqueda" (see PostSearch). */}
        <Input
          key={query ?? ""}
          id={INPUT_ID}
          type="search"
          name="q"
          defaultValue={query}
          placeholder={t("placeholder")}
          maxLength={MAX_QUERY_LENGTH}
          className="pl-8"
        />
      </div>

      <Button type="submit" variant="outline">
        {t("submit")}
      </Button>

      {query && (
        <Link href={userListHref({ role })} className={buttonVariants({ variant: "ghost" })}>
          {t("clear")}
        </Link>
      )}
    </Form>
  );
}
