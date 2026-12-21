import type { Locale } from "next-intl";
import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent, useState } from "react";
import type { PostStatus, RichTextDoc } from "@/lib/content/types";
import { savePostTranslation, type SavePostTranslationResult } from "@/lib/studio/post-actions";
import type { PostTranslationErrors } from "@/lib/validation/post";
import { AUTOSAVE_DELAY_MS, saveIndicator } from "./save-state";

// What the editor saves, as on screen: "" for an empty SEO title or
// description (savePostTranslation stores null).
export type TranslationValues = {
  title: string;
  slug: string;
  excerpt: string;
  content: RichTextDoc;
  seoTitle: string;
  seoDescription: string;
};

type Failure = {
  // invalid: the server turned the values down, and fieldErrors says why.
  // saveFailed: the network or the server failed; trying again may work.
  error: "invalid" | "saveFailed";
  fieldErrors: PostTranslationErrors;
  // The values that failed: a draft does not send them again on its own.
  snapshot: string;
};

type TranslationSaverOptions = {
  postId: string;
  locale: Locale;
  // The article's status: a draft saves itself, a published or scheduled
  // article only when Any asks.
  status: PostStatus;
  // The fields as they are now.
  values: TranslationValues;
  // The translation's updated_at when the page read it.
  updatedAt: Date;
};

// Saves one translation of an article (savePostTranslation) and says how
// that is going. A custom hook: a function whose name starts with "use" and
// that calls other hooks. It keeps the state and the effects of saving out
// of the editor's component, which only shows the fields.
//
// - A draft saves itself AUTOSAVE_DELAY_MS after the last change, and at
//   once when Any leaves the page.
// - Cmd+S (Ctrl+S) saves at once, and so does requestSave, for the
//   "Actualizar" and "Reintentar" buttons. saveNow also saves at once, and
//   says when it is done, for whoever has to wait for it (the tabs).
// - One save at a time: a change made during a save waits for it to end.
// - Nothing is sent when the fields are as they were last saved.
// - The browser asks before closing or reloading a page with unsaved
//   changes; for a published or scheduled article, so does a click on a
//   link.
export function useTranslationSaver({
  postId,
  locale,
  status,
  values,
  updatedAt,
}: TranslationSaverOptions) {
  const t = useTranslations("Studio.posts.editor.save");

  // The values as a string: two equal strings, the same values.
  const snapshot = JSON.stringify(values);

  // What was last saved, and the updated_at to send with the next save.
  // To begin with, what the page read.
  const [saved, setSaved] = useState({ snapshot, updatedAt });
  const [isSaving, setIsSaving] = useState(false);
  const [saveRequested, setSaveRequested] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  // Set for good: after a conflict, nothing is saved from this page.
  const [conflict, setConflict] = useState(false);

  const isDirty = snapshot !== saved.snapshot;
  const autosave = status === "draft";
  // Leaving now would lose something.
  const hasUnsavedWork = (isDirty || isSaving) && !conflict;
  const leaveMessage = t("leave");

  // Saves the fields, if they changed since the last save. Resolves to
  // whether they are saved now: true if they already were or the save
  // worked, false if it failed or nothing can be saved (a save already on
  // its way, a conflict).
  //
  // A plain function, created on each render, so it always sees this
  // render's values (the fields, saved.updatedAt…). Event handlers call it
  // directly, as the language tabs do before switching; the effects below
  // call it through `save`.
  async function saveNow(): Promise<boolean> {
    setSaveRequested(false);
    if (isSaving || conflict) {
      return false;
    }
    if (!isDirty) {
      return true;
    }

    setIsSaving(true);
    // What is sent now: Any may keep typing while the save is on its way.
    const sent = snapshot;
    let result: SavePostTranslationResult;
    try {
      result = await savePostTranslation({
        postId,
        locale,
        status,
        updatedAt: saved.updatedAt,
        ...values,
      });
    } catch {
      // No answer: the network is down, or the server failed.
      result = { error: "saveFailed" };
    }

    if ("updatedAt" in result) {
      setSaved({ snapshot: sent, updatedAt: result.updatedAt });
      setFailure(null);
    } else if (result.error === "conflict") {
      setConflict(true);
    } else {
      setFailure({
        error: result.error,
        fieldErrors: result.error === "invalid" ? result.fieldErrors : {},
        snapshot: sent,
      });
    }
    setIsSaving(false);
    return "updatedAt" in result;
  }

  // An Effect Event: what the effects below call. It always runs this
  // render's saveNow without being one of their dependencies. As a
  // dependency, it would change on every keystroke and restart the effects
  // that call it.
  const save = useEffectEvent(() => {
    void saveNow();
  });

  // The only effect that starts saves. It runs again whenever one of its
  // dependencies changes, after React first runs the cleanup of the
  // previous run.
  //
  // The debounce: each keystroke changes `snapshot`, so the cleanup clears
  // the pending timer and a new one starts. Only when Any stops typing for
  // AUTOSAVE_DELAY_MS does a timer reach its end.
  //
  // When a save ends, isSaving changes, this runs again, and a change made
  // in the meantime gets its own timer.
  useEffect(() => {
    if (isSaving || conflict) {
      return;
    }

    let delay: number;
    if (saveRequested) {
      delay = 0;
    } else if (autosave && isDirty && failure?.snapshot !== snapshot) {
      delay = AUTOSAVE_DELAY_MS;
    } else {
      return;
    }

    const timer = setTimeout(() => save(), delay);
    return () => clearTimeout(timer);
  }, [isSaving, conflict, saveRequested, autosave, isDirty, failure, snapshot]);

  // Cmd+S (Ctrl+S) saves, instead of the browser's "Save page as". The
  // listener is added once, and removed when the page goes away.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === "s"
      ) {
        event.preventDefault();
        // In an event handler, not in the effect itself: React allows it.
        setSaveRequested(true);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Closing the tab, reloading or typing another address: the browser asks
  // first, with its own words (a page cannot choose them).
  useEffect(() => {
    if (!hasUnsavedWork) {
      return;
    }
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedWork]);

  // Moving to another studio page does not unload this one, so the browser
  // does not ask. For a draft, the changes are saved at once instead.
  const saveDraftNow = useEffectEvent(() => {
    if (autosave) {
      save();
    }
  });
  // No dependencies: the effect runs when the page appears, and its cleanup
  // when the page goes away, whether React removes it or hides it (Next.js
  // keeps the last pages visited, hidden, to show them again at once).
  useEffect(() => {
    return () => saveDraftNow();
  }, []);

  // A published or scheduled article is not saved behind Any's back: a
  // click on a link asks first. In the capture phase, so it runs before
  // the link's own click handler (Next.js's Link does not navigate when the
  // click was cancelled).
  useEffect(() => {
    if (autosave || !hasUnsavedWork) {
      return;
    }
    function handleClick(event: MouseEvent) {
      // A link opened in a new tab or window leaves this page as it is.
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (
        !(link instanceof HTMLAnchorElement) ||
        // A link in the article's text: a click there places the cursor.
        link.isContentEditable ||
        link.hasAttribute("download") ||
        (link.target !== "" && link.target !== "_self")
      ) {
        return;
      }
      if (!window.confirm(leaveMessage)) {
        event.preventDefault();
      }
    }
    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, [autosave, hasUnsavedWork, leaveMessage]);

  const indicator = saveIndicator({ isDirty, isSaving, failed: failure !== null, conflict });

  return {
    indicator,
    // Back to the saved values, the errors no longer apply.
    fieldErrors: isDirty && failure ? failure.fieldErrors : {},
    // "Reintentar": only when trying again may work.
    canRetry: indicator === "error" && failure?.error === "saveFailed",
    canSave: isDirty && !isSaving && !conflict,
    conflict,
    requestSave: () => setSaveRequested(true),
    saveNow,
  };
}
