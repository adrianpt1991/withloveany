"use client";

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
import { useToastManager } from "@/components/studio/ui/toast";
import { type CancelScheduleState, cancelSchedule } from "@/lib/studio/publish-actions";

type CancelScheduleButtonProps = {
  postId: string;
  // The title shown in the question, or "Sin título".
  title: string;
};

// "Cancelar programación" on a scheduled article's page, with a dialog that
// asks first: the article goes back to drafts. The action checks on the
// server that it is still scheduled.
//
// On success the page renders again as a draft's, without this button: the
// toast lives in the studio's frame, and stays. On failure the error shows
// inside the dialog, which stays open.
export function CancelScheduleButton({ postId, title }: CancelScheduleButtonProps) {
  const t = useTranslations("Studio.posts.cancelSchedule");
  const { add } = useToastManager();
  const [state, formAction, pending] = useActionState(
    async (previousState: CancelScheduleState, formData: FormData) => {
      const result = await cancelSchedule(previousState, formData);
      if (result === null) {
        add({ title: t("done") });
      }
      return result;
    },
    null,
  );

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>{t("trigger")}</AlertDialogTrigger>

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
            <AlertDialogAction type="submit" disabled={pending}>
              {pending ? t("pending") : t("confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
