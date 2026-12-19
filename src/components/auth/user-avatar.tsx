"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

const sizes = {
  // The header button.
  small: { className: "size-8 text-base", imageSizes: "32px" },
  // The account page.
  large: { className: "size-24 text-4xl", imageSizes: "96px" },
} as const;

type UserAvatarProps = {
  name: string;
  email: string;
  image?: string | null;
  size?: keyof typeof sizes;
};

// The reader's Google photo, round. Without a photo, or if it fails to load,
// the first letter of their name (or of their email) takes its place.
// Decorative: the name always appears next to it, or in the label of the
// button around it.
export function UserAvatar({ name, email, image, size = "small" }: UserAvatarProps) {
  const [hasFailed, setHasFailed] = useState(false);
  // Array.from splits by character, so a name that starts with an accented
  // letter or an emoji keeps it whole.
  const initial = Array.from(name.trim() || email)[0]?.toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-brass bg-linen font-display text-espresso",
        sizes[size].className,
      )}
    >
      {image && !hasFailed ? (
        <Image
          src={image}
          alt=""
          fill
          sizes={sizes[size].imageSizes}
          className="object-cover"
          onError={() => setHasFailed(true)}
        />
      ) : (
        initial
      )}
    </span>
  );
}
