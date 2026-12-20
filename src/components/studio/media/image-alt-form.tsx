"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/studio/ui/button";
import { useToastManager } from "@/components/studio/ui/toast";
import { updateImageAlt } from "@/lib/studio/media-actions";
import type { StudioImage } from "@/lib/studio/media-list";
import { AltField, AltHelp } from "./alt-field";

type ImageAltFormProps = {
  image: StudioImage;
  // Whether the image is inside an article's text, whose nodes keep their
  // own alt: then a note says this change does not reach them.
  usedInContent: boolean;
};

// The alt texts of an image, in its detail panel, saved with the
// updateImageAlt Server Action.
//
// The fields are controlled, for their counters. React leaves controlled
// fields alone after an action, so the texts stay as typed, saved or not.
export function ImageAltForm({ image, usedInContent }: ImageAltFormProps) {
  const t = useTranslations("Studio.media.detail.alt");
  const [state, formAction, pending] = useActionState(updateImageAlt, null);
  const [altEn, setAltEn] = useState(image.altEn);
  const [altEs, setAltEs] = useState(image.altEs ?? "");
  const { add } = useToastManager();
  const savedMessage = t("saved");

  // One toast per save: each answer from the action is a new object.
  useEffect(() => {
    if (state?.saved) {
      add({ title: savedMessage });
    }
  }, [state, add, savedMessage]);

  // Compared as the action saves them, trimmed. After a save, the page
  // renders again with the new texts, and the button turns off.
  const changed = altEn.trim() !== image.altEn || altEs.trim() !== (image.altEs ?? "");
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="imageId" value={image.id} />

      <AltField
        id="detail-alt-en"
        locale="en"
        name="altEn"
        value={altEn}
        onChange={setAltEn}
        error={errors.altEn}
        disabled={pending}
      />
      <AltField
        id="detail-alt-es"
        locale="es"
        name="altEs"
        value={altEs}
        onChange={setAltEs}
        error={errors.altEs}
        disabled={pending}
      />
      {usedInContent && <p className="text-sm text-muted-foreground">{t("contentNote")}</p>}
      <AltHelp />

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${state.error}`)}
        </p>
      )}

      <Button type="submit" disabled={pending || !changed} className="self-start">
        {pending ? t("pending") : t("save")}
      </Button>
    </form>
  );
}
