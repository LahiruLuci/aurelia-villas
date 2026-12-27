"use client";

import type { ImageLoaderProps } from "next/image";

/**
 * Responsive loader for Unsplash CDN photography. The CDN resizes/crops
 * (auto=format serves WebP/AVIF), so next/image generates a proper srcset
 * without routing remote photos through the server image optimizer.
 * When local photos replace the CDN URLs, remove this loader.
 */
export function unsplashLoader({ src, width, quality }: ImageLoaderProps) {
  try {
    const url = new URL(src);
    const originalW = Number(url.searchParams.get("w"));
    const originalH = Number(url.searchParams.get("h"));
    url.searchParams.set("w", String(width));
    if (originalW > 0 && originalH > 0) {
      url.searchParams.set("h", String(Math.round((width * originalH) / originalW)));
    }
    url.searchParams.set("q", String(quality ?? 80));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    return url.toString();
  } catch {
    return src;
  }
}
