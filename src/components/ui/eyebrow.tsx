import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  accent: "text-accent",
  muted: "text-stone",
  inherit: "",
} as const;

type EyebrowProps = ComponentProps<"p"> & {
  tone?: keyof typeof tones;
};

export function Eyebrow({ tone = "muted", className, ...props }: EyebrowProps) {
  return (
    <p
      className={cn(
        "font-display text-xs font-semibold tracking-[0.24em] uppercase",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
