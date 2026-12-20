"use client";

import { EditorContent, useEditor, type UseEditorOptions } from "@tiptap/react";
import { Placeholder } from "@tiptap/extensions";
import { FileLockIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/studio/empty-state";
import type { RichTextDoc } from "@/lib/content/types";
import { editorContentStyles } from "./editor-styles";
import { EditorToolbar } from "./editor-toolbar";
import { canEditContent, editorContent, editorExtensions, LinkShortcut } from "./extensions";

type RichTextEditorProps = {
  // The saved document. The editor reads it once, when it is created: to
  // open another one, its parent renders it with a new key.
  content: RichTextDoc;
  // The language of the text (en, es), which is not the studio's: for the
  // browser's spelling check and for screen readers.
  lang: string;
};

// The article's text: Tiptap's editor and its toolbar. A document the
// editor cannot open whole (it has blocks the editor does not support yet)
// is not opened at all, so it can never be saved half empty.
export function RichTextEditor({ content, lang }: RichTextEditorProps) {
  const t = useTranslations("Studio.posts.editor.unsupported");
  // Checked once: the content does not change while the editor is open.
  const [canEdit] = useState(() => canEditContent(content));

  if (!canEdit) {
    return (
      <EmptyState
        icon={FileLockIcon}
        title={t("title")}
        description={t("description")}
        className="rounded-lg border border-dashed py-16"
      />
    );
  }

  return <TiptapEditor content={content} lang={lang} />;
}

function TiptapEditor({ content, lang }: RichTextEditorProps) {
  const t = useTranslations("Studio.posts.editor");
  const [linkOpen, setLinkOpen] = useState(false);

  // The editor's options, created once. useEditor compares them on every
  // render and, when they differ, updates the editor: new arrays and objects
  // on each render (when the title above changes, for instance) would make
  // it update every time.
  const [options] = useState<UseEditorOptions>(() => ({
    extensions: [
      ...editorExtensions,
      Placeholder.configure({ placeholder: t("contentPlaceholder") }),
      // setLinkOpen never changes, so the extension can keep it.
      LinkShortcut.configure({ onOpen: () => setLinkOpen(true) }),
    ],
    content: editorContent(content),
    // The server cannot run the editor, which needs the browser's DOM. The
    // editor is created after hydration, in the browser: until then
    // useEditor returns null, on the server and in the browser's first
    // render alike, so both render the same HTML.
    immediatelyRender: false,
    // The default in Tiptap 3, written out: a keystroke does not render this
    // component again. The toolbar subscribes to what it needs instead
    // (useEditorState).
    shouldRerenderOnTransaction: false,
    editorProps: {
      // The editable area's own attributes.
      attributes: {
        class: editorContentStyles,
        "aria-label": t("contentLabel"),
        lang,
      },
    },
  }));

  const editor = useEditor(options);

  return (
    <div className="flex flex-col gap-6">
      <EditorToolbar editor={editor} linkOpen={linkOpen} onLinkOpenChange={setLinkOpen} />
      {/* min-h: the same height before the editor exists as after, so
          nothing below it jumps. */}
      <EditorContent editor={editor} className="min-h-80" />
    </div>
  );
}
