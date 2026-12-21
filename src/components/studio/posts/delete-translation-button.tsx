"use client";

import { Trash2Icon } from "lucide-react";
import { type Locale, useTranslations } from "next-intl";
import { useActionState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/studio/ui/alert-dialog";
import { Button } from "@/components/studio/ui/button";
import { deletePostTranslation } from "@/lib/studio/post-actions";

type DeleteTranslationButtonProps = {
  postId: string;
  // Any language but the default one: the page never offers English.
  locale: Locale;
  // It is on the site now (the article is published and it is ready): its
  // links will stop working.
  live: boolean;
};

// "Eliminar versión" next to a language's tab, with a dialog that asks
// first. As in DeleteDraftButton, the action redirects on success (to the
// English tab, which shows the notice) and returns an error otherwise.
export function DeleteTranslationButton({ postId, locale, live }: DeleteTranslationButtonProps) {
  const t = useTranslations("Studio.posts.translations.delete");
  const [state, formAction, pending] = useActionState(deletePostTranslation, null);

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" size="sm" />}>
        <Trash2Icon aria-hidden="true" />
        {t("trigger")}
      </AlertDialogTrigger>

      <AlertDialogContent>
        <form action={formAction} className="contents">
          <input type="hidden" name="postId" value={postId} />
          <input type="hidden" name="locale" value={locale} />

          <AlertDialogHeader>
            <AlertDialogTitle>{t("title", { locale })}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("description")} {live && t("live")}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {t(`errors.${state.error}`)}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction type="submit" variant="destructive" disabled={pending}>
              {pending ? t("pending") : t("confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
