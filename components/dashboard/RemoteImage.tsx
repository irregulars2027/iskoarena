"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";

// Hosts next/image may resize; keep in step with remotePatterns in next.config.ts.
const OPTIMIZABLE = /^https:\/\/([a-z0-9-]+\.supabase\.co|ik\.imagekit\.io)\//i;

/**
 * Image from user-supplied storage; size it with `className`. Hosts outside
 * next.config.ts load as-is, because next/image throws on them. Shows
 * `fallback` when there is no URL or it fails to load.
 */
export function RemoteImage({ src, alt, className, fallback = null, width = 640 }: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  /** Widest size the image is shown at, in CSS pixels. */
  width?: number;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) return <>{fallback}</>;
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={width}
      unoptimized={!src.startsWith("/") && !OPTIMIZABLE.test(src)}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}

export function initials(name: string): string {
  return name.trim().split(/\s+/).map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase();
}
