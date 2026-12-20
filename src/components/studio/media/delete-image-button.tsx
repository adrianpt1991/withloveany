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
import { deleteImage } from "@/lib/studio/media-actions";

type DeleteImageButtonProps = {
  imageId: number;
  // Whether the image is used anywhere: then it cannot be deleted.
  inUse: boolean;
  // The library's search and limit, to come back to the same list.
  query?: string;
  limit: number;
};

// "Eliminar imagen" in the detail panel, with a dialog that asks first. Off
// while the image is used, with a note that says why; the action checks it
// again on the server.
//
// On success the action redirects to the library, which shows the toast. On
// failure it returns an error, shown inside the dialog, which stays open.
export function DeleteImageButton({ imageId, inUse, query, limit }: DeleteImageButtonProps) {
  const t = useTranslations("Studio.media.delete");
  const [state, formAction, pending] = useActionState(deleteImage, null);

  return (
    <div className="flex flex-col gap-2">
      <AlertDialog>
        <AlertDialogTrigger
          disabled={inUse}
          render={<Button variant="destructive" className="self-start" />}
        >
          <Trash2Icon aria-hidden="true" />
          {t("trigger")}
        </AlertDialogTrigger>

        <AlertDialogContent>
          <form action={formAction} className="contents">
            <input type="hidden" name="imageId" value={imageId} />
            {query && <input type="hidden" name="q" value={query} />}
            <input type="hidden" name="limit" value={limit} />

            <AlertDialogHeader>
              <AlertDialogTitle>{t("title")}</AlertDialogTitle>
              <AlertDialogDescription>{t("description")}</AlertDialogDescription>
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

      {inUse && <p className="text-sm text-muted-foreground">{t("inUseNote")}</p>}
    </div>
  );
}
