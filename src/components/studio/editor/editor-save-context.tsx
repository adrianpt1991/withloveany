"use client";

import { createContext, type ReactNode, type RefObject, use, useEffect, useRef } from "react";

// Saves the editor's changes, and says whether they are saved now.
type SaveNow = () => Promise<boolean>;

// How the rest of an article's page reaches the editor's saveNow: the
// publish dialog, in the header, saves Any's changes before it checks the
// article. The editor and the dialog are far apart in the tree, so a
// context, which the page puts around both, carries it.
//
// What it carries is a ref, not the function itself: the editor makes a new
// saveNow on every keystroke, and a ref can change without rendering the
// page's components again. Only the dialog reads it, when it opens.
const EditorSaveContext = createContext<RefObject<SaveNow | null> | null>(null);

export function EditorSaveProvider({ children }: { children: ReactNode }) {
  const saveNowRef = useRef<SaveNow | null>(null);
  return <EditorSaveContext value={saveNowRef}>{children}</EditorSaveContext>;
}

// For the editor: makes its latest saveNow available. No dependencies, so
// the effect runs after every render, and the ref always holds the saveNow
// that sees what is on screen. The cleanup empties it when the editor goes
// away (another language's tab without a translation, for instance).
export function useProvideEditorSave(saveNow: SaveNow): void {
  const saveNowRef = use(EditorSaveContext);
  useEffect(() => {
    if (!saveNowRef) {
      return;
    }
    saveNowRef.current = saveNow;
    return () => {
      saveNowRef.current = null;
    };
  });
}

// For the publish dialog: saves the editor's changes. With no editor on the
// page, there is nothing to save.
export function useEditorSave(): SaveNow {
  const saveNowRef = use(EditorSaveContext);
  return () => saveNowRef?.current?.() ?? Promise.resolve(true);
}
