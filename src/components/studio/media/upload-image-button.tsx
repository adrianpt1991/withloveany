"use client";

import { ImageUpIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/studio/ui/button";
import { useToastManager } from "@/components/studio/ui/toast";
import { UploadImageDialog } from "./upload-image-dialog";

// The "Subir imagen" button of the image library and its dialog. Once the
// image is saved, the dialog closes and a toast confirms it.
export function UploadImageButton() {
  const t = useTranslations("Studio.media");
  const [open, setOpen] = useState(false);
  const { add } = useToastManager();

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <ImageUpIcon aria-hidden="true" />
        {t("uploadButton")}
      </Button>
      <UploadImageDialog
        open={open}
        onOpenChange={setOpen}
        onUploaded={() => {
          setOpen(false);
          add({ title: t("uploaded") });
        }}
      />
    </>
  );
}
