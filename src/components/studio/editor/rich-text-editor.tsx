"use client";

import {
  EditorContent,
  ReactNodeViewRenderer,
  useEditor,
  type UseEditorOptions,
} from "@tiptap/react";
import { Placeholder } from "@tiptap/extensions";
import { FileLockIcon } from "lucide-react";
import { type Locale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { EmptyState } from "@/components/studio/empty-state";
import { ImagePickerDialog } from "@/components/studio/media/image-picker-dialog";
import type { RichTextDoc } from "@/lib/content/types";
import type { StudioImage } from "@/lib/studio/media-list";
import { editorContentStyles } from "./editor-styles";
import { EditorToolbar } from "./editor-toolbar";
import { canEditContent, editorDocument, editorExtensions, LinkShortcut } from "./extensions";
import { ImageNodeView } from "./image-node-view";
import { NodeViewContext } from "./node-view-context";
import { QuoteNodeView } from "./quote-node-view";
import { YoutubeDialog } from "./youtube-dialog";
import { YoutubeNodeView } from "./youtube-node-view";

type RichTextEditorProps = {
  // The saved document. The editor reads it once, when it is created: to
  // open another one, its parent renders it with a new key.
  content: RichTextDoc;
  // The language of the text (en, es), which is not the studio's: for the
  // browser's spelling check and for screen readers.
  lang: Locale;
  // The library images the saved document shows. Read once, like content.
  images: StudioImage[];
  // Called with the whole document after each change, as editorDocument
  // gives it.
  onChange: (content: RichTextDoc) => void;
  // The text can be read and selected, but not changed.
  readOnly: boolean;
  // At the end of the toolbar, always in view: the save status.
  toolbarEnd: ReactNode;
};

// The article's text: Tiptap's editor and its toolbar. A document the
// editor cannot open whole (it has blocks the editor does not support yet)
// is not opened at all, so it can never be saved half empty.
export function RichTextEditor({ toolbarEnd, ...props }: RichTextEditorProps) {
  const t = useTranslations("Studio.posts.editor.unsupported");
  // Checked once: the content does not change while the editor is open.
  const [canEdit] = useState(() => canEditContent(props.content));

  if (!canEdit) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-end gap-2 border-b py-2">{toolbarEnd}</div>
        <EmptyState
          icon={FileLockIcon}
          title={t("title")}
          description={t("description")}
          className="rounded-lg border border-dashed py-16"
        />
      </div>
    );
  }

  return <TiptapEditor toolbarEnd={toolbarEnd} {...props} />;
}

function TiptapEditor({
  content,
  lang,
  images: initialImages,
  onChange,
  readOnly,
  toolbarEnd,
}: RichTextEditorProps) {
  const t = useTranslations("Studio.posts.editor");
  const [linkOpen, setLinkOpen] = useState(false);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);
  // The images the text shows, by id, for their views. An image chosen in a
  // picker is added before it goes into the text.
  const [images, setImages] = useState(
    () => new Map(initialImages.map((image) => [image.id, image])),
  );
  // The document after the last change. null until the first one.
  const latestContent = useRef<RichTextDoc | null>(null);

  // The editor's options, created once. useEditor compares them on every
  // render and, when they differ, updates the editor: new arrays and objects
  // on each render (when the title above changes, for instance) would make
  // it update every time.
  const [options] = useState<UseEditorOptions>(() => ({
    extensions: [
      // Images, quotes and videos are drawn by React components.
      ...editorExtensions({
        image: ReactNodeViewRenderer(ImageNodeView),
        quote: ReactNodeViewRenderer(QuoteNodeView),
        video: ReactNodeViewRenderer(YoutubeNodeView),
      }),
      Placeholder.configure({ placeholder: t("contentPlaceholder") }),
      // setLinkOpen never changes, so the extension can keep it.
      LinkShortcut.configure({ onOpen: () => setLinkOpen(true) }),
    ],
    content: editorDocument(content),
    // When Any moves to another studio page, Next.js hides this one instead
    // of removing it (<Activity>), and React runs the cleanup of its
    // effects. useEditor destroys the editor there and, when the page shows
    // again, creates a new one from these options: with the text the page
    // opened with, not the text Any wrote. Just before a new editor builds
    // its document, it gets the latest one instead.
    onBeforeCreate: ({ editor }) => {
      if (latestContent.current) {
        editor.setOptions({ content: latestContent.current });
      }
    },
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

  // Listens to the editor's changes while it exists. The cleanup removes the
  // listener: when the editor goes away, or before listening again with a
  // new onChange.
  useEffect(() => {
    if (!editor) {
      return;
    }
    function handleUpdate() {
      const doc = editor.getJSON() as RichTextDoc;
      latestContent.current = doc;
      onChange(doc);
    }
    editor.on("update", handleUpdate);
    return () => {
      editor.off("update", handleUpdate);
    };
  }, [editor, onChange]);

  // false: making the text read-only is not a change to it, so the editor
  // does not report one.
  useEffect(() => {
    editor?.setEditable(!readOnly, false);
  }, [editor, readOnly]);

  // The same object until one of its parts changes: every node view reads
  // it, and a new object on each keystroke would render them all again.
  const nodeView = useMemo(
    () => ({
      images,
      addImage: (image: StudioImage) =>
        setImages((current) => new Map(current).set(image.id, image)),
      readOnly,
      lang,
    }),
    [images, readOnly, lang],
  );

  // The image goes where the cursor was: focus() brings back the selection
  // the editor kept while the picker was open.
  function insertImage(image: StudioImage) {
    setImagePickerOpen(false);
    nodeView.addImage(image);
    editor
      ?.chain()
      .focus()
      .insertContent({ type: "image", attrs: { mediaId: image.id } })
      .run();
  }

  function insertVideo(videoId: string) {
    setVideoDialogOpen(false);
    editor?.chain().focus().insertContent({ type: "youtube", attrs: { videoId } }).run();
  }

  return (
    <NodeViewContext value={nodeView}>
      <div className="flex flex-col gap-6">
        <EditorToolbar
          editor={editor}
          linkOpen={linkOpen}
          onLinkOpenChange={setLinkOpen}
          onInsertImage={() => setImagePickerOpen(true)}
          onInsertVideo={() => setVideoDialogOpen(true)}
          readOnly={readOnly}
          end={toolbarEnd}
        />
        {/* min-h: the same height before the editor exists as after, so
            nothing below it jumps. @container: a wide image is as wide as
            this area (100cqw). */}
        <EditorContent editor={editor} className="@container min-h-80" />
      </div>

      <ImagePickerDialog
        open={imagePickerOpen}
        onOpenChange={setImagePickerOpen}
        onSelect={insertImage}
        title={t("image.insertTitle")}
        confirmLabel={t("image.insert")}
      />
      <YoutubeDialog
        open={videoDialogOpen}
        onOpenChange={setVideoDialogOpen}
        onSubmit={insertVideo}
        title={t("video.insertTitle")}
        confirmLabel={t("video.insert")}
      />
    </NodeViewContext>
  );
}
