"use client";

import Image from "next/image";
import { useState } from "react";

type UserAvatarProps = {
  name: string;
  email: string;
  image?: string | null;
};

// The reader's Google photo, round, 32 px. Without a photo, or if it fails to
// load, the first letter of their name (or of their email) takes its place.
// Decorative: the button around it carries the label.
export function UserAvatar({ name, email, image }: UserAvatarProps) {
  const [hasFailed, setHasFailed] = useState(false);
  // Array.from splits by character, so a name that starts with an accented
  // letter or an emoji keeps it whole.
  const initial = Array.from(name.trim() || email)[0]?.toUpperCase();

  return (
    <span
      aria-hidden="true"
      className="relative flex size-8 items-center justify-center overflow-hidden rounded-full border border-brass bg-linen font-display text-base text-espresso"
    >
      {image && !hasFailed ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="32px"
          className="object-cover"
          onError={() => setHasFailed(true)}
        />
      ) : (
        initial
      )}
    </span>
  );
}
