"use client";

import { type ChainedCommands, type Editor, useEditorState } from "@tiptap/react";
import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ImagePlusIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  type LucideIcon,
  MinusIcon,
  Redo2Icon,
  SquarePlayIcon,
  TextQuoteIcon,
  Undo2Icon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "@/components/studio/ui/button";
import { Toggle } from "@/components/studio/ui/toggle";
import { TooltipProvider } from "@/components/studio/ui/tooltip";
import { LinkPopover } from "./link-popover";
import { SHORTCUTS } from "./shortcuts";
import { ToolbarTooltip } from "./toolbar-tooltip";

type EditorToolbarProps = {
  // null until the editor exists, in the browser: the buttons show,
  // disabled, so nothing moves when it appears.
  editor: Editor | null;
  linkOpen: boolean;
  onLinkOpenChange: (open: boolean) => void;
  // "Imagen" and "Vídeo": the editor opens the image picker, or the field
  // for a YouTube address.
  onInsertImage: () => void;
  onInsertVideo: () => void;
  // The text cannot be changed: every button is disabled.
  readOnly: boolean;
  // At the end of the bar, always in view: the save status.
  end: ReactNode;
};

// The formats a toggle turns on and off.
type Format = "heading2" | "heading3" | "bold" | "italic" | "bulletList" | "orderedList" | "quote";

// The editor's toolbar. It sticks below the studio's header while the text
// scrolls. On narrow screens its buttons scroll sideways, and `end` stays.
export function EditorToolbar({
  editor,
  linkOpen,
  onLinkOpenChange,
  onInsertImage,
  onInsertVideo,
  readOnly,
  end,
}: EditorToolbarProps) {
  const t = useTranslations("Studio.posts.editor.toolbar");

  // The editor changes on every keystroke, without React knowing. This hook
  // subscribes to it and runs the selector after each change, but the
  // toolbar only renders again when the selector's result is different:
  // moving the cursor within plain text renders nothing.
  const state = useEditorState({
    editor,
    selector: ({ editor }) => {
      if (!editor) {
        return null;
      }
      return {
        heading2: editor.isActive("heading", { level: 2 }),
        heading3: editor.isActive("heading", { level: 3 }),
        bold: editor.isActive("bold"),
        italic: editor.isActive("italic"),
        link: editor.isActive("link"),
        bulletList: editor.isActive("bulletList"),
        orderedList: editor.isActive("orderedList"),
        quote: editor.isActive("blockquote"),
        // can() runs a command without applying it: false when there is
        // nothing to undo or redo, or when the selection cannot become a
        // quote (a quote holds only paragraphs: not a heading, nor a list).
        canUndo: editor.can().undo(),
        canRedo: editor.can().redo(),
        canQuote: editor.can().toggleBlockquote(),
      };
    },
  });

  const disabled = state === null || readOnly;

  // Runs a command on the editor. focus() first brings the focus back to the
  // text, for a keyboard user who pressed the button with Enter or Space.
  function run(command: (chain: ChainedCommands) => ChainedCommands) {
    if (editor) {
      command(editor.chain().focus()).run();
    }
  }

  // A toggle for a format: pressed while the selection has it. enabled:
  // false when the format cannot apply to the selection.
  function formatToggle(
    format: Format,
    Icon: LucideIcon,
    command: (chain: ChainedCommands) => ChainedCommands,
    enabled = true,
  ) {
    return (
      <ToolbarTooltip
        label={t(format)}
        shortcut={SHORTCUTS[format]}
        render={
          <Toggle
            pressed={state?.[format] ?? false}
            onPressedChange={() => run(command)}
            disabled={disabled || !enabled}
            className="w-8 px-0"
          />
        }
      >
        <Icon aria-hidden="true" />
      </ToolbarTooltip>
    );
  }

  return (
    // One provider for the toolbar: after the first tooltip, moving to the
    // next button shows its tooltip at once.
    <TooltipProvider>
      <div className="sticky top-16 z-20 -mx-4 flex items-center gap-3 border-b bg-background px-4 py-2 md:mx-0 md:px-0">
        <div
          role="toolbar"
          aria-label={t("label")}
          // A click on a button leaves the focus, and the selection, in the
          // text. On a phone, the keyboard stays open.
          onMouseDown={(event) => event.preventDefault()}
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
        >
          <ToolbarTooltip
            label={t("undo")}
            shortcut={SHORTCUTS.undo}
            render={
              <Button
                variant="ghost"
                size="icon"
                disabled={disabled || !state?.canUndo}
                onClick={() => run((chain) => chain.undo())}
              />
            }
          >
            <Undo2Icon aria-hidden="true" />
          </ToolbarTooltip>
          <ToolbarTooltip
            label={t("redo")}
            shortcut={SHORTCUTS.redo}
            render={
              <Button
                variant="ghost"
                size="icon"
                disabled={disabled || !state?.canRedo}
                onClick={() => run((chain) => chain.redo())}
              />
            }
          >
            <Redo2Icon aria-hidden="true" />
          </ToolbarTooltip>

          <Separator />
          {formatToggle("heading2", Heading2Icon, (chain) => chain.toggleHeading({ level: 2 }))}
          {formatToggle("heading3", Heading3Icon, (chain) => chain.toggleHeading({ level: 3 }))}

          <Separator />
          {formatToggle("bold", BoldIcon, (chain) => chain.toggleBold())}
          {formatToggle("italic", ItalicIcon, (chain) => chain.toggleItalic())}
          <LinkPopover
            editor={editor}
            open={linkOpen}
            onOpenChange={onLinkOpenChange}
            active={state?.link ?? false}
            disabled={disabled}
          />

          <Separator />
          {formatToggle("bulletList", ListIcon, (chain) => chain.toggleBulletList())}
          {formatToggle("orderedList", ListOrderedIcon, (chain) => chain.toggleOrderedList())}
          {formatToggle(
            "quote",
            TextQuoteIcon,
            (chain) => chain.toggleBlockquote(),
            state?.canQuote ?? false,
          )}

          <Separator />
          <ToolbarTooltip
            label={t("image")}
            render={
              <Button variant="ghost" size="icon" disabled={disabled} onClick={onInsertImage} />
            }
          >
            <ImagePlusIcon aria-hidden="true" />
          </ToolbarTooltip>
          <ToolbarTooltip
            label={t("video")}
            render={
              <Button variant="ghost" size="icon" disabled={disabled} onClick={onInsertVideo} />
            }
          >
            <SquarePlayIcon aria-hidden="true" />
          </ToolbarTooltip>
          {/* Also "---" at the start of an empty line. */}
          <ToolbarTooltip
            label={t("divider")}
            render={
              <Button
                variant="ghost"
                size="icon"
                disabled={disabled}
                onClick={() => run((chain) => chain.setHorizontalRule())}
              />
            }
          >
            <MinusIcon aria-hidden="true" />
          </ToolbarTooltip>
        </div>

        {/* Outside the toolbar: its buttons are not formats, and a click
            on them may move the focus. */}
        <div className="flex shrink-0 items-center gap-2">{end}</div>
      </div>
    </TooltipProvider>
  );
}

function Separator() {
  return <div aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />;
}
