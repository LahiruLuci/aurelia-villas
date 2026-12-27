"use client";

import Image from "next/image";
import { heroSlides } from "@/data/heroSlides";
import { cx } from "@/lib/utils";
import { unsplashLoader } from "@/lib/imageLoader";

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
              {/* Mobile art-directed portrait crop */}
              <Image
                loader={unsplashLoader}
                src={slide.image.mobileSrc}
                alt=""
                fill
                sizes="100vw"
                quality={85}
                priority={i === 0}
                loading={i === 0 ? undefined : "lazy"}
                className="hero-img object-cover md:hidden"
                style={{ objectPosition: slide.image.mobilePosition }}
              />
              {/* Desktop landscape crop */}
              <Image
                loader={unsplashLoader}
                src={slide.image.src}
                alt=""
                fill
                sizes="100vw"
                quality={85}
                priority={i === 0}
                loading={i === 0 ? undefined : "lazy"}
                className="hero-img hidden object-cover md:block"
                style={{ objectPosition: slide.image.position }}
              />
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
