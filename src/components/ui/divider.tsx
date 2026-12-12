import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type DividerProps = ComponentProps<"hr"> & { short?: boolean };

export function Divider({ short = false, className, ...props }: DividerProps) {
  return (
    <hr className={cn("h-px border-0 bg-brass", short ? "w-16" : "w-full", className)} {...props} />
  );
}
