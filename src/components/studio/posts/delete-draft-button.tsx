"use client";

import { Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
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
import { deleteDraft } from "@/lib/studio/post-actions";

type DeleteDraftButtonProps = {
  postId: string;
  // The title shown in the question, or "Sin título".
  title: string;
};

// "Eliminar" on a draft's page, with a dialog that asks first. The page only
// shows it for drafts; the action checks it again on the server.
//
// On success the action redirects to the list, which shows the toast. On
// failure it returns an error, shown inside the dialog, which stays open.
export function DeleteDraftButton({ postId, title }: DeleteDraftButtonProps) {
  const t = useTranslations("Studio.posts.delete");
  const [state, formAction, pending] = useActionState(deleteDraft, null);

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2Icon aria-hidden="true" />
        {t("trigger")}
      </AlertDialogTrigger>

      <AlertDialogContent>
        <form action={formAction} className="contents">
          <input type="hidden" name="postId" value={postId} />

          <AlertDialogHeader>
            <AlertDialogTitle>{t("title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("description", { title })}</AlertDialogDescription>
          </AlertDialogHeader>

          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {t(`errors.${state.error}`)}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{t("cancel")}</AlertDialogCancel>
            {/* Not a Close: the dialog stays open while the action runs,
                and if it fails. */}
            <AlertDialogAction type="submit" variant="destructive" disabled={pending}>
              {pending ? t("pending") : t("confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
