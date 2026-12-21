"use client";

import type { Editor } from "@tiptap/react";
import { LinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/studio/ui/button";
import { Input } from "@/components/studio/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/studio/ui/popover";
import { normalizeLinkInput } from "@/lib/content/links";
import { cn } from "@/lib/utils";
import { SHORTCUTS } from "./shortcuts";
import { ToolbarTooltip } from "./toolbar-tooltip";

type LinkPopoverProps = {
  // null until the editor exists, in the browser.
  editor: Editor | null;
  // Controlled by the editor: both this button and Cmd+K open it.
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Whether the cursor or the selection is on a link.
  active: boolean;
  disabled: boolean;
};

// The toolbar's link button and the field it opens, to add a link to the
// selected text, change its address or remove it.
export function LinkPopover({ editor, open, onOpenChange, active, disabled }: LinkPopoverProps) {
  const t = useTranslations("Studio.posts.editor.toolbar");

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen, details) => {
        onOpenChange(nextOpen);
        // Escape, or the button again: back to the text, where the cursor
        // was. A click elsewhere leaves the focus where it landed.
        if (!nextOpen && (details.reason === "escape-key" || details.reason === "trigger-press")) {
          editor?.commands.focus();
        }
      }}
    >
      <ToolbarTooltip
        label={t("link")}
        shortcut={SHORTCUTS.link}
        render={
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                disabled={disabled}
                className={cn(active && "bg-muted")}
              />
            }
          />
        }
      >
        <LinkIcon aria-hidden="true" />
      </ToolbarTooltip>

      {/* Its own focus handling, above: Base UI would return it to the
          button. */}
      <PopoverContent align="start" finalFocus={false} className="w-80">
        {/* Rendered only while open, so each time the form starts again
            from the link under the cursor. */}
        {editor && <LinkForm editor={editor} close={() => onOpenChange(false)} />}
      </PopoverContent>
    </Popover>
  );
}

function LinkForm({ editor, close }: { editor: Editor; close: () => void }) {
  const t = useTranslations("Studio.posts.editor.link");
  // The address of the link under the cursor, if there is one. Read once,
  // when the form appears: the selection does not change while it is open.
  const [currentHref] = useState<string | undefined>(() => editor.getAttributes("link").href);
  const [value, setValue] = useState(currentHref ?? "");
  const [invalid, setInvalid] = useState(false);
  const inputId = useId();
  const messageId = useId();

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const href = normalizeLinkInput(value);
    if (href === null) {
      setInvalid(true);
      return;
    }

    const chain = editor.chain().focus();
    if (editor.state.selection.empty && !editor.isActive("link")) {
      // Nothing selected: the address becomes the link's text. unsetMark
      // keeps what is typed next out of the link.
      chain
        .insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] })
        .unsetMark("link")
        .run();
    } else {
      // extendMarkRange: with the cursor inside a link, the whole link.
      chain.extendMarkRange("link").setLink({ href }).run();
    }
    close();
  }

  function remove() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    close();
  }

  return (
    <form onSubmit={apply} className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium">
        {t("label")}
      </label>
      <Input
        id={inputId}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setInvalid(false);
        }}
        // Text, not "url": the field also takes paths (/journal/…) and
        // addresses without https://. inputMode still shows the URL
        // keyboard on phones.
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        placeholder={t("placeholder")}
        aria-invalid={invalid}
        aria-describedby={messageId}
      />
      <p
        id={messageId}
        className={cn("text-xs", invalid ? "text-destructive" : "text-muted-foreground")}
      >
        {invalid ? t("invalid") : t("hint")}
      </p>

      <div className="mt-1 flex justify-end gap-2">
        {currentHref && (
          <Button type="button" variant="ghost" onClick={remove}>
            {t("remove")}
          </Button>
        )}
        <Button type="submit">{t("apply")}</Button>
      </div>
    </form>
  );
}
