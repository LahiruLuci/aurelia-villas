"use client";

import type { CSSProperties } from "react";
import { heroSlides } from "@/data/heroSlides";
import { cx } from "@/lib/utils";
import { unsplashLoader } from "@/lib/imageLoader";

// Let the browser choose one crop before it starts downloading.
function candidates(src: string, widths: number[]) {
  return widths.map((width) =>
    `${unsplashLoader({ src, width, quality: 85 })} ${width}w`
  ).join(", ");
}

const sources = heroSlides.map(({ image }) => ({
  mobile: candidates(image.mobileSrc, [480, 640, 828, 960, 1080, 1280, 1536]),
  desktop: candidates(image.src, [828, 1080, 1280, 1440, 1600, 1920, 2400]),
}));

export function HeroMedia({ active }: { active: number }) {
  return (
    <div data-hero-media className="absolute -inset-5 will-change-transform" aria-hidden>
      {heroSlides.map((slide, i) => {
        const isActive = i === active;
        return (
          <div
            key={slide.id}
            data-slide-media={i}
            className={cx(
              "absolute inset-0 transition-opacity duration-[1500ms] ease-[cubic-bezier(0.65,0,0.25,1)]",
              isActive ? "z-[2] opacity-100" : "z-[1] opacity-0",
            )}
          >
            <div data-kenburns className="absolute inset-0 will-change-transform">
              <picture>
                <source media="(width < 48rem)" srcSet={sources[i].mobile} sizes="100vw" />
                <img
                  alt=""
                  sizes="100vw"
                  srcSet={sources[i].desktop}
                  src={slide.image.src}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "low"}
                  decoding="async"
                  className="hero-img absolute inset-0 h-full w-full object-cover [object-position:var(--mobile-focus)] md:[object-position:var(--desktop-focus)]"
                  style={{
                    "--mobile-focus": slide.image.mobilePosition,
                    "--desktop-focus": slide.image.position,
                  } as CSSProperties}
                />
              </picture>
            </div>
            {/* Cinematic overlays, tuned per photograph */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(90deg, rgba(8,26,25,${slide.image.overlay}) 0%, rgba(8,26,25,${slide.image.overlay * 0.55}) 42%, rgba(8,26,25,0.05) 78%)`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-overlay/55 via-transparent to-overlay/65 [background-size:100%_100%]" />
            <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-overlay/78 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-overlay/60 to-transparent" />
          </div>
        );
      })}
    </div>
  );
}
