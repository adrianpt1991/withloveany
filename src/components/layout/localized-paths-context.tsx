"use client";

import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import type { LocalizedPaths } from "@/lib/localized-paths";

// How the language switcher, in the shared layout, learns where the current
// page lives in each locale. A layout does not receive the params of the page
// inside it, and a post's slug changes between locales, so each page announces
// its own paths by rendering <CurrentPagePaths>. Everything stays static: the
// paths are props computed when the page is prerendered.
//
// The switcher receives them once the page has hydrated. Before that, and
// without JavaScript, it links to the home page of each locale.

type LocalizedPathsContextValue = {
  paths: LocalizedPaths | null;
  setPaths: (paths: LocalizedPaths | null) => void;
};

const LocalizedPathsContext = createContext<LocalizedPathsContextValue | null>(null);

export function LocalizedPathsProvider({ children }: { children: ReactNode }) {
  const [paths, setPaths] = useState<LocalizedPaths | null>(null);

  return <LocalizedPathsContext value={{ paths, setPaths }}>{children}</LocalizedPathsContext>;
}

// Renders nothing. While the page that renders it is on screen, the provider
// holds its paths. The cleanup clears them, so a page that announces none,
// such as the 404, does not inherit those of the page before it.
export function CurrentPagePaths({ paths }: { paths: LocalizedPaths }) {
  const { setPaths } = useLocalizedPathsContext();

  useEffect(() => {
    setPaths(paths);
    return () => setPaths(null);
  }, [paths, setPaths]);

  return null;
}

// The paths of the page on screen, or null when it has announced none.
export function useCurrentPagePaths(): LocalizedPaths | null {
  return useLocalizedPathsContext().paths;
}

function useLocalizedPathsContext() {
  const context = useContext(LocalizedPathsContext);
  if (!context) {
    throw new Error("LocalizedPathsProvider is missing above this component");
  }
  return context;
}
