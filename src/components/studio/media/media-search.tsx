import { SearchIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Form from "next/form";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/studio/ui/button";
import { Input } from "@/components/studio/ui/input";
import { siteConfig } from "@/config/site";
import { mediaListHref } from "@/lib/studio/media-list";
import { MAX_QUERY_LENGTH } from "@/lib/studio/post-list";
import { cn } from "@/lib/utils";

const INPUT_ID = "media-search";

type MediaSearchProps = {
  query?: string;
  className?: string;
};

// The search by alt text, in either language. As PostSearch, a GET form
// whose fields are the URL: /studio/media?q=… With no limit field, each
// search starts with one page.
export async function MediaSearch({ query, className }: MediaSearchProps) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.media.library.search",
  });

  return (
    <Form
      action="/studio/media"
      role="search"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      <label htmlFor={INPUT_ID} className="sr-only">
        {t("label")}
      </label>
      <div className="relative w-full sm:w-72">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        {/* The key: see PostSearch. */}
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
        <Link href={mediaListHref({})} className={buttonVariants({ variant: "ghost" })}>
          {t("clear")}
        </Link>
      )}
    </Form>
  );
}
