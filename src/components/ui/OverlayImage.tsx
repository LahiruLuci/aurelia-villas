"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";

/** Keep the photo through the exit animation without fetching hidden panels. */
export function OverlayImage({ open, alt, ...props }: ImageProps & { open: boolean }) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open || !mounted) return;
    const timeout = window.setTimeout(() => setMounted(false), 900);
    return () => window.clearTimeout(timeout);
  }, [open, mounted]);

  return open || mounted ? <Image {...props} alt={alt} /> : null;
}
