"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

function getInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function sizeClass(size: "sm" | "md" | "lg") {
  if (size === "sm") {
    return "h-8 w-8 text-[10px]";
  }

  if (size === "lg") {
    return "h-14 w-14 text-sm";
  }

  return "h-10 w-10 text-xs";
}

function pixelSize(size: "sm" | "md" | "lg") {
  if (size === "sm") {
    return 32;
  }

  if (size === "lg") {
    return 56;
  }

  return 40;
}

export function EntityAvatar({
  name,
  imageUrl,
  alt,
  size = "md",
  className = "",
}: {
  name: string;
  imageUrl: string | null | undefined;
  alt?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  const shouldShowImage = Boolean(imageUrl) && !failed;
  const avatarSize = pixelSize(size);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface-muted)] font-semibold text-[var(--muted-ink)] ${sizeClass(size)} ${className}`}
      aria-label={alt ?? `${name} badge`}
      title={name}
    >
      {shouldShowImage ? (
        <Image
          src={imageUrl as string}
          alt={alt ?? `${name} badge`}
          width={avatarSize}
          height={avatarSize}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </span>
  );
}
