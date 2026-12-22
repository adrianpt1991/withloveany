"use client";

import { useLocale } from "next-intl";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

// The part of Turnstile's browser API that this widget uses.
// https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string;
      remove: (widgetId: string) => void;
    };
  }
}

type TurnstileWidgetProps = {
  siteKey: string;
  // Changes after each answer from the server. A token only works once, so
  // every new attempt needs a new widget.
  attempt: unknown;
};

// Cloudflare's check that the visitor is a person. Render it inside a <form>:
// once the check passes, it adds a hidden field with its token,
// cf-turnstile-response. Mounting it loads Cloudflare's script, so mount it
// only when the form is about to be used.
export function TurnstileWidget({ siteKey, attempt }: TurnstileWidgetProps) {
  const locale = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isScriptReady, setIsScriptReady] = useState(false);

  // An effect, because the widget is not React's: Cloudflare's script draws
  // it inside the empty <div>. The cleanup removes it when the visitor goes to
  // another page: Next.js keeps this one hidden, with its state, and runs the
  // effect again if they come back.
  useEffect(() => {
    if (!isScriptReady || !containerRef.current || !window.turnstile) {
      return;
    }

    const widgetId = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      language: locale,
      theme: "light",
      size: "flexible",
      // Invisible, unless Cloudflare needs the visitor to tick a box.
      appearance: "interaction-only",
    });
    return () => window.turnstile?.remove(widgetId);
  }, [isScriptReady, siteKey, locale, attempt]);

  return (
    <>
      <Script
        // "explicit": the script waits for render() instead of looking for
        // widgets in the page by itself.
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setIsScriptReady(true)}
      />
      <div ref={containerRef} />
    </>
  );
}
