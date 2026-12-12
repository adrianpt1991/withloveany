import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "border-espresso bg-espresso text-ivory hover:border-cocoa hover:bg-cocoa",
  outline: "border-espresso text-espresso hover:bg-espresso hover:text-ivory",
  light: "border-ivory text-ivory hover:bg-ivory hover:text-cocoa",
} as const;

type ButtonVariant = keyof typeof variants;

export function buttonStyles(variant: ButtonVariant = "outline", className?: string) {
  return cn(
    "inline-flex min-h-12 items-center justify-center gap-2 border px-7",
    "font-display text-sm font-semibold tracking-[0.2em] uppercase transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles(variant, className)} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

export function ButtonLink({ variant, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonStyles(variant, className)} {...props} />;
}
