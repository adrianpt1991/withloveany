"use client";

import { ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ImagePickerDialog } from "@/components/studio/media/image-picker-dialog";
import { MediaThumbnail } from "@/components/studio/media/media-thumbnail";
import { Button } from "@/components/studio/ui/button";
import type { StudioImage } from "@/lib/studio/media-list";

type TermImageFieldProps = {
  // The photo chosen, or null.
  image: StudioImage | null;
  onChange: (image: StudioImage | null) => void;
  disabled?: boolean;
};

// A room's photo, in its side panel: its tile on the home page and on the
// rooms page, cropped square around its focal point, as the thumbnail
// shows it. Unlike an article's cover, it is saved with the rest of the
// form: the hidden field carries its id, or "" for none.
export function TermImageField({ image, onChange, disabled = false }: TermImageFieldProps) {
  const t = useTranslations("Studio.taxonomy.form.image");
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <p id="term-image-label" className="text-sm font-medium">
        {t("label")}
      </p>
      <p className="text-sm text-muted-foreground">{t("hint")}</p>

      <input type="hidden" name="coverMediaId" value={image?.id ?? ""} />
      {image ? (
        <MediaThumbnail image={image} sizes="160px" className="w-40 rounded-lg" />
      ) : (
        <div className="flex size-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 text-center">
          <ImageIcon aria-hidden="true" className="size-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setPickerOpen(true)}
          disabled={disabled}
          aria-describedby="term-image-label"
        >
          {image ? t("change") : t("choose")}
        </Button>
        {image && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => onChange(null)}
            disabled={disabled}
            aria-describedby="term-image-label"
          >
            {t("remove")}
          </Button>
        )}
      </div>

      <ImagePickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        title={t("pickerTitle")}
        confirmLabel={t("pickerConfirm")}
        currentId={image?.id}
        onSelect={(chosen) => {
          setPickerOpen(false);
          onChange(chosen);
        }}
      />
    </div>
  );
}
