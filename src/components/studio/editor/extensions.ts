import { Extension, getSchema } from "@tiptap/core";
import { ListItem } from "@tiptap/extension-list";
import StarterKit from "@tiptap/starter-kit";
import { isSafeHref } from "@/lib/content/links";
import { HEADING_LEVELS } from "@/lib/content/rich-text";
import type { RichTextDoc } from "@/lib/content/types";

// What the article editor knows how to write. Each Tiptap extension adds
// nodes (paragraph, heading…), marks (bold, link…) or behaviour (undo,
// keyboard shortcuts) to the editor; together they make its schema, the
// rules a document must follow. No React here, so the tests can build the
// same schema in Node (extensions.test.ts) and check it against the model.
//
// The placeholder ("Empieza a escribir…") is added by the editor component,
// which has the studio's messages: it changes nothing in the schema.
export const editorExtensions = [
  StarterKit.configure({
    // H1 is the article's title.
    heading: { levels: [...HEADING_LEVELS] },
    link: {
      // In the editor, a click places the cursor; it does not follow the link.
      openOnClick: false,
      defaultProtocol: "https",
      // The same check as the Zod schema's, for every link: set from the
      // link field, pasted, or typed as a URL and turned into a link.
      isAllowedUri: (url) => isSafeHref(url),
      // The document stores only the address. The public site decides how a
      // link opens (src/components/content/rich-text.tsx).
      HTMLAttributes: { target: null, rel: null },
    },
    // Replaced below, with stricter content.
    listItem: false,
    // Not in the model, or not in the editor yet: the quote and the
    // divider come with their own buttons.
    blockquote: false,
    code: false,
    codeBlock: false,
    hardBreak: false,
    horizontalRule: false,
    strike: false,
    underline: false,
  }),
  // Tiptap's list item takes any block after its first paragraph, so typing
  // "## " in a list would put a heading inside it. The model only allows
  // paragraphs and lists there.
  ListItem.extend({
    content: "paragraph (paragraph | bulletList | orderedList)*",
  }),
];

// Cmd+K (Ctrl+K outside a Mac) opens the link field. Tiptap's Link has no
// shortcut of its own, because the field is the app's. An extension adds
// behaviour without adding anything to the schema: this one only binds a
// key, and calls the function the editor component gives it.
export const LinkShortcut = Extension.create<{ onOpen: () => void }>({
  name: "linkShortcut",

  addOptions() {
    return { onOpen: () => {} };
  },

  addKeyboardShortcuts() {
    return {
      "Mod-k": () => {
        this.options.onOpen();
        // Handled: the browser does not run its own Cmd+K.
        return true;
      },
    };
  },
});

// The editor's schema, built once.
export const editorSchema = getSchema(editorExtensions);

// Whether the editor can open a document without losing anything. Tiptap
// replaces content it cannot read (a node type it does not have, such as an
// image before the editor supports images) with an empty document, and
// saving that would erase the article. The editor checks first and, if this
// returns false, does not open the content at all.
export function canEditContent(doc: RichTextDoc): boolean {
  // A document with no blocks, as a new draft has, is invalid in
  // ProseMirror (a document holds at least one block): the editor starts
  // from its own empty one instead (see editorContent).
  if (doc.content.length === 0) {
    return true;
  }

  try {
    // nodeFromJSON fails on an unknown node or mark type; check() on a node
    // in the wrong place, such as a heading inside a list item.
    editorSchema.nodeFromJSON(doc).check();
    return true;
  } catch {
    return false;
  }
}

// The content to open the editor with. undefined makes Tiptap start with
// its empty document: one empty paragraph.
export function editorContent(doc: RichTextDoc): RichTextDoc | undefined {
  return doc.content.length === 0 ? undefined : doc;
}
