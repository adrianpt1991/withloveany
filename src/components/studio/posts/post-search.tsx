import { SearchIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Form from "next/form";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/studio/ui/button";
import { Input } from "@/components/studio/ui/input";
import { siteConfig } from "@/config/site";
import type { PostStatus } from "@/lib/content/types";
import { MAX_QUERY_LENGTH, postListHref } from "@/lib/studio/post-list";
import { cn } from "@/lib/utils";

const INPUT_ID = "post-search";

type PostSearchProps = {
  status?: PostStatus;
  query?: string;
  className?: string;
};

// The search by title. next/form, with a path as its action, is a GET form:
// submitting it goes to /studio/posts?q=…, with a client-side navigation
// once JavaScript has loaded, and as a normal page load before that.
//
// The fields are the URL: the status travels in a hidden field, so searching
// keeps the tab; with no page field, every search starts on page 1.
export async function PostSearch({ status, query, className }: PostSearchProps) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.posts.search",
  });

  return (
    <Form
      action="/studio/posts"
      role="search"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {status && <input type="hidden" name="status" value={status} />}

      <label htmlFor={INPUT_ID} className="sr-only">
        {t("label")}
      </label>
      <div className="relative w-full sm:w-72">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        {/* defaultValue only sets the field's first value: after that, the
            field keeps what was typed. The key mounts a new field whenever
            the search in the URL changes another way, such as "Clear
            search", so it shows that search. */}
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
        <Link href={postListHref({ status })} className={buttonVariants({ variant: "ghost" })}>
          {t("clear")}
        </Link>
      )}
    </Form>
  );
}
