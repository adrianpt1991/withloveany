"use client";

import { Toast } from "@base-ui/react/toast";
import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

// The studio's toasts, built on Base UI's Toast: shadcn's base styles ship
// Sonner instead, which would add two dependencies. Written by hand, so not
// in the shadcn registry.
//
// ToastProvider wraps the studio's frame (layout.tsx). Any Client Component
// inside it shows a toast with useToastManager().add({ title }).

export const useToastManager = Toast.useToastManager;

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider>
      {children}
      {/* The viewport is a landmark: F6 moves the keyboard focus to the
          toasts and back. It announces each toast to screen readers. */}
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] flex-col gap-2 sm:w-80">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

// The toasts, one under the other, newest last. A toast fades in and out,
// and can be swiped to the right to dismiss it.
function ToastList() {
  const { toasts } = Toast.useToastManager();
  const t = useTranslations("Studio.toast");

  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection="right"
      className="translate-x-(--toast-swipe-movement-x) rounded-lg border bg-popover text-popover-foreground transition-[opacity,translate] duration-200 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-2 data-starting-style:opacity-0"
    >
      <Toast.Content className="flex items-start gap-3 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Toast.Title className="text-sm font-medium" />
          <Toast.Description className="text-sm text-muted-foreground" />
        </div>
        <Toast.Close
          aria-label={t("close")}
          className="-m-1 rounded-md p-1 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <XIcon aria-hidden="true" className="size-4" />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ));
}
