import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  accent: "text-accent",
  muted: "text-stone",
  inherit: "",
} as const;

type EyebrowTone = keyof typeof tones;

export function eyebrowStyles(tone: EyebrowTone = "muted", className?: string) {
  return cn(
    "font-display text-xs font-semibold tracking-[0.24em] uppercase",
    tones[tone],
    className,
  );
}

type EyebrowProps = ComponentProps<"p"> & {
  tone?: EyebrowTone;
};

export function Eyebrow({ tone, className, ...props }: EyebrowProps) {
  return <p className={eyebrowStyles(tone, className)} {...props} />;
}
