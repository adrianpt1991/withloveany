import { ArrowLeftIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorSaveProvider } from "@/components/studio/editor/editor-save-context";
import { PostEditor } from "@/components/studio/editor/post-editor";
import { FlashToast } from "@/components/studio/flash-toast";
import { AddTranslation } from "@/components/studio/posts/add-translation";
import { CancelScheduleButton } from "@/components/studio/posts/cancel-schedule-button";
import { DeleteDraftButton } from "@/components/studio/posts/delete-draft-button";
import { DeleteTranslationButton } from "@/components/studio/posts/delete-translation-button";
import { PostLocales } from "@/components/studio/posts/post-locales";
import { PostSettingsForm } from "@/components/studio/posts/post-settings-form";
import { PostStatusBadge } from "@/components/studio/posts/post-status-badge";
import { PublishDialog } from "@/components/studio/posts/publish-dialog";
import type { TabLanguage } from "@/components/studio/posts/translation-tabs";
import { UnpublishButton } from "@/components/studio/posts/unpublish-button";
import { buttonVariants } from "@/components/studio/ui/button";
import { siteConfig } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { requireRole } from "@/lib/auth/session";
import { contentMediaIds } from "@/lib/content/rich-text";
import { getSiteUrl } from "@/lib/env";
import { FLASH_COOKIE, toFlash } from "@/lib/studio/flash";
import { getStudioImagesByIds } from "@/lib/studio/media";
import { getPublishChecklist } from "@/lib/studio/publishing";
import { parsePostTab } from "@/lib/studio/post-tabs";
import {
  getStudioPost,
  getStudioPostCover,
  getStudioPostSettings,
  getStudioPostTranslation,
} from "@/lib/studio/posts";
import { earliestScheduleDay, localDay, timeZoneCity } from "@/lib/studio/schedule";
import { getTaxonomyOptions } from "@/lib/studio/taxonomy";
import { cn } from "@/lib/utils";

// An article's page in the studio, at /studio/posts/[id]: its status, the
// actions its status allows ("Eliminar" and "Publicar…" for a draft;
// "Cancelar programación", "Cambiar fecha" and "Publicar ahora" once
// scheduled; "Despublicar" once published), a tab per language with the
// editor of that translation, and its settings.
//
// The tab lives in the URL: ?lang=es for Spanish, nothing for English
// (src/lib/studio/post-tabs.ts). params and searchParams only exist once a
// request arrives, so the page renders on each request, inside loading.tsx's
// <Suspense>.
export default async function PostPage({ params, searchParams }: PageProps<"/studio/posts/[id]">) {
  const { id } = await params;
  await requireRole("editor", `/studio/posts/${id}`);

  const locale = parsePostTab(await searchParams);
  const [post, settings, translation, cover, options, t, tFlash, format, cookieStore] =
    await Promise.all([
      getStudioPost(id),
      getStudioPostSettings(id),
      getStudioPostTranslation(id, locale),
      getStudioPostCover(id),
      getTaxonomyOptions(),
      getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.posts" }),
      getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.flash" }),
      getFormatter({ locale: siteConfig.studioLocale }),
      cookies(),
    ]);

  // An id that matches no post, or is not a uuid. The studio's 404 is the
  // site's own (studio/not-found.tsx), as for any unknown path under
  // /studio. Every post has its English translation: a draft is created
  // with it, and it cannot be deleted.
  if (!post || !settings || (!translation && locale === routing.defaultLocale)) {
    notFound();
  }

  // Once the post is known: the images of its text (one query for all), and
  // for a draft or a scheduled article, what publishing it needs.
  const [images, checklist] = await Promise.all([
    translation ? getStudioImagesByIds(contentMediaIds(translation.content)) : [],
    post.status === "published" ? null : getPublishChecklist(post.id),
  ]);

  // For the publish dialog: the first day it offers, tomorrow in the site's
  // time zone. Here, on the server: the browser's clock and time zone may
  // differ, and its first render must match the server's. With Cache
  // Components, a page may only read the time once it has read the request,
  // as it has by now.
  const minDay = earliestScheduleDay(new Date(), siteConfig.timeZone);

  // Every language of the site, for the tabs, with the state of the
  // article's translation in it: null where it has none yet.
  const languages: TabLanguage[] = routing.locales.map((code) => ({
    locale: code,
    ready: post.languages.find((language) => language.locale === code)?.ready ?? null,
  }));

  // A notice left by a Server Action that redirected here, such as
  // "Versión eliminada" (see src/lib/studio/flash.ts).
  const flash = toFlash(cookieStore.get(FLASH_COOKIE)?.value);

  const title = post.title ?? t("untitled");
  // For the checklist: null for all year.
  const seasonName = options.seasons.find((season) => season.key === settings.season)?.name;

  return (
    // The header's publish dialog saves the editor's changes first: the
    // provider lets it reach the editor, further down.
    <EditorSaveProvider>
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        {flash && <FlashToast flash={flash} message={tFlash(flash)} />}
        <Link
          href="/studio/posts"
          className={cn(buttonVariants({ variant: "ghost" }), "-ml-2.5 self-start")}
        >
          <ArrowLeftIcon aria-hidden="true" />
          {t("editor.back")}
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            {/* For screen readers: on screen, the title is the editor's
              field. */}
            <h2 className="sr-only">{title}</h2>
            <div className="flex flex-wrap items-center gap-3">
              <PostStatusBadge status={post.status} />
              {post.status === "scheduled" && post.scheduledAt && (
                // "Se publicará el miércoles, 23 de diciembre de 2026 por la
                // mañana (hora de Madrid)": the cron job's time, in words.
                <time
                  dateTime={localDay(post.scheduledAt, siteConfig.timeZone)}
                  className="text-sm text-muted-foreground"
                >
                  {t("scheduledFor", {
                    date: format.dateTime(post.scheduledAt, { dateStyle: "full" }),
                    city: timeZoneCity(siteConfig.timeZone),
                  })}
                </time>
              )}
              {post.status === "published" && post.publishedAt && (
                // In the site's time zone (siteConfig.timeZone, set in
                // src/i18n/request.ts), wherever the server runs.
                <time
                  dateTime={post.publishedAt.toISOString()}
                  className="text-sm text-muted-foreground"
                >
                  {t("publishedOn", {
                    date: format.dateTime(post.publishedAt, {
                      dateStyle: "long",
                      timeStyle: "short",
                    }),
                  })}
                </time>
              )}
              <PostLocales languages={post.languages} />
            </div>
          </div>

          {/* What the status allows. Each action checks the status again: the
            post may have changed since this page was rendered. */}
          <div className="flex flex-wrap gap-2">
            {post.status === "draft" && <DeleteDraftButton postId={post.id} title={title} />}
            {post.status === "draft" && checklist && (
              <PublishDialog
                variant="draft"
                postId={post.id}
                checklist={checklist}
                seasonName={seasonName ?? null}
                minDay={minDay}
              />
            )}
            {post.status === "scheduled" && post.scheduledAt && checklist && (
              <>
                <CancelScheduleButton postId={post.id} title={title} />
                <PublishDialog
                  variant="reschedule"
                  postId={post.id}
                  checklist={checklist}
                  seasonName={seasonName ?? null}
                  minDay={minDay}
                  scheduledDay={localDay(post.scheduledAt, siteConfig.timeZone)}
                />
                <PublishDialog
                  variant="publishNow"
                  postId={post.id}
                  checklist={checklist}
                  seasonName={seasonName ?? null}
                  minDay={minDay}
                />
              </>
            )}
            {post.status === "published" && <UnpublishButton postId={post.id} title={title} />}
          </div>
        </div>

        {/* Two columns on wide screens: the editor, and the settings beside
          it. On narrow ones, the settings come after the editor. */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          {translation ? (
            // The key: another article or language gets a new editor, with
            // its own state.
            <PostEditor
              key={`${post.id}:${translation.locale}`}
              postId={post.id}
              status={post.status}
              translation={translation}
              images={images}
              // In the translation's language: /preview/[id], /es/preview/[id].
              previewHref={getPathname({
                locale: translation.locale,
                href: `/preview/${post.id}`,
              })}
              languages={languages}
              siteUrl={getSiteUrl()}
              // /journal, or /es/journal: the slug follows it.
              journalPath={getPathname({ locale: translation.locale, href: "/journal" })}
              tabActions={
                // English is never deleted.
                translation.locale !== routing.defaultLocale && (
                  <DeleteTranslationButton
                    postId={post.id}
                    locale={translation.locale}
                    live={
                      post.status === "published" &&
                      languages.some(
                        (language) => language.locale === translation.locale && language.ready,
                      )
                    }
                  />
                )
              }
            />
          ) : (
            <AddTranslation
              key={`${post.id}:${locale}`}
              postId={post.id}
              locale={locale}
              languages={languages}
            />
          )}

          {/* The key: another article's page gets a new form, with its own
            state, not the previous article's answers. */}
          <PostSettingsForm
            key={post.id}
            postId={post.id}
            status={post.status}
            cover={cover}
            options={options}
            defaults={settings}
          />
        </div>
      </div>
    </EditorSaveProvider>
  );
}
