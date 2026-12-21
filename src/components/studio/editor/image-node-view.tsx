"use client";

import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { EllipsisIcon, ImageOffIcon, ReplaceIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ImagePickerDialog } from "@/components/studio/media/image-picker-dialog";
import { Button } from "@/components/studio/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/studio/ui/dropdown-menu";
import { CAPTION_MAX_LENGTH, IMAGE_SIZES, type ImageSize } from "@/lib/content/rich-text";
import { altIn, type StudioImage } from "@/lib/studio/media-list";
import { cn } from "@/lib/utils";
import { useImageView } from "./image-view-context";

// How wide the image is in the editor, for next/image: the text column, or
// the whole writing area beside the settings.
const IMAGE_SIZES_ATTR: Record<ImageSize, string> = {
  normal: "(min-width: 1024px) 640px, 100vw",
  wide: "(min-width: 1024px) 800px, 100vw",
};

// An image of the text, as the editor shows it: a NodeView. Tiptap draws
// every other node from its schema (a paragraph is a <p>); for this one it
// renders this React component instead, with the node and the functions
// that change it (updateAttributes, deleteNode). What it changes goes into
// the document, like any edit: it can be undone, and it is saved.
//
// The image keeps its own proportions, as on the site. A wide one spans the
// whole writing area: EditorContent is a container (@container), and 100cqw
// is its width.
export function ImageNodeView({
  node,
  selected,
  updateAttributes,
  deleteNode,
  editor,
}: NodeViewProps) {
  const t = useTranslations("Studio.posts.editor.image");
  const { images, addImage, readOnly, lang } = useImageView();
  const [pickerOpen, setPickerOpen] = useState(false);

  // Tiptap types attributes loosely: the schema (image-node.ts) sets them.
  const mediaId = node.attrs.mediaId as number;
  const size = node.attrs.size as ImageSize;
  const caption = (node.attrs.caption as string | null) ?? "";
  const image = images.get(mediaId);

  function replace(chosen: StudioImage) {
    setPickerOpen(false);
    addImage(chosen);
    updateAttributes({ mediaId: chosen.id });
  }

  function remove() {
    deleteNode();
    editor.commands.focus();
  }

  return (
    <NodeViewWrapper
      as="figure"
      className={cn(
        "my-10 md:my-12",
        size === "wide" && "relative left-1/2 w-[100cqw] max-w-none -translate-x-1/2",
      )}
    >
      <div
        className={cn(
          "relative rounded-sm",
          selected && "ring-3 ring-ring ring-offset-2 ring-offset-background",
        )}
      >
        {image ? (
          <>
            <Image
              src={image.url}
              width={image.width}
              height={image.height}
              alt={altIn(image, lang)}
              sizes={IMAGE_SIZES_ATTR[size]}
              className="h-auto w-full bg-muted"
            />
            <ImageMenu
              size={size}
              disabled={readOnly}
              onSizeChange={(value) => updateAttributes({ size: value })}
              onReplace={() => setPickerOpen(true)}
              onRemove={remove}
            />
          </>
        ) : (
          // No <p> here: the writing area's styles space every paragraph
          // of the text.
          <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-10 text-center font-sans text-sm">
            <ImageOffIcon aria-hidden="true" className="size-5 text-muted-foreground" />
            <div className="mt-2 font-medium">{t("missing.title")}</div>
            <div className="max-w-xs text-muted-foreground">{t("missing.description")}</div>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" disabled={readOnly} onClick={() => setPickerOpen(true)}>
                {t("replace")}
              </Button>
              <Button variant="ghost" disabled={readOnly} onClick={remove}>
                {t("remove")}
              </Button>
            </div>
          </div>
        )}
      </div>

      <CaptionField
        caption={caption}
        onChange={(value) => updateAttributes({ caption: value })}
        readOnly={readOnly}
        lang={lang}
        label={t("captionLabel")}
        placeholder={t("captionPlaceholder")}
      />

      <ImagePickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={replace}
        title={t("replaceTitle")}
        confirmLabel={t("replace")}
        currentId={mediaId}
      />
    </NodeViewWrapper>
  );
}

type ImageMenuProps = {
  size: ImageSize;
  disabled: boolean;
  onSizeChange: (size: ImageSize) => void;
  onReplace: () => void;
  onRemove: () => void;
};

// The "⋯" button over the image's corner, and its menu: the image's size,
// another image in its place, or none.
function ImageMenu({ size, disabled, onSizeChange, onReplace, onRemove }: ImageMenuProps) {
  const t = useTranslations("Studio.posts.editor.image");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        render={
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label={t("menu")}
            className="absolute top-2 right-2 font-sans"
          />
        }
      >
        <EllipsisIcon aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t("size")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={size}
            onValueChange={(value: ImageSize) => onSizeChange(value)}
          >
            {IMAGE_SIZES.map((option) => (
              <DropdownMenuRadioItem key={option} value={option}>
                {t(`sizes.${option}`)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onReplace}>
            <ReplaceIcon aria-hidden="true" />
            {t("replace")}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={onRemove}>
            <Trash2Icon aria-hidden="true" />
            {t("remove")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type CaptionFieldProps = {
  // The caption in the document.
  caption: string;
  onChange: (caption: string) => void;
  readOnly: boolean;
  lang: string;
  label: string;
  placeholder: string;
};

// The caption, written under the image as the site shows it. Plain text, in
// a field of its own: Tiptap leaves the keys typed in a field to it.
//
// The field keeps its own text. Tiptap tells React that the node changed a
// moment after each keystroke, not during it; a field showing the node's
// caption directly would get its text back late, and the cursor would jump
// to the end. The node can also change without the field, with Cmd+Z: then
// the field takes the node's caption.
function CaptionField({
  caption,
  onChange,
  readOnly,
  lang,
  label,
  placeholder,
}: CaptionFieldProps) {
  const [text, setText] = useState(caption);
  const [lastCaption, setLastCaption] = useState(caption);

  // Adjusting state while rendering, as React recommends for "state that
  // follows a prop": React renders again at once, before showing anything.
  if (caption !== lastCaption) {
    setLastCaption(caption);
    setText(caption);
  }

  return (
    <input
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        onChange(event.target.value);
      }}
      readOnly={readOnly}
      maxLength={CAPTION_MAX_LENGTH}
      lang={lang}
      aria-label={label}
      placeholder={placeholder}
      className="mt-3 w-full border-b border-transparent bg-transparent px-5 pb-1 text-center font-display text-base text-stone italic outline-none placeholder:text-muted-foreground focus-visible:border-input md:px-0"
    />
  );
}
