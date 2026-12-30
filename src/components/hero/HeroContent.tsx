"use client";

import { explore } from "@/config/navigation";
import { PremiumButton } from "@/components/ui/PremiumButton";
import type { HeroSlide } from "@/types/hero";

export function HeroContent({
  slide,
  onExplore,
}: {
  slide: HeroSlide;
  onExplore: () => void;
}) {
  return (
    <div data-hero-content className="max-w-[58rem]">
      <p
        data-hero-fade
        className="label-caps mb-6 flex items-center gap-4 text-gold-light sm:mb-8"
      >
        <span className="h-px w-12 bg-gold/90" aria-hidden />
        {slide.location}
      </p>
      <p className="hero-headline font-display text-ivory">
        <span className="line-mask">
          <span data-headline-line>{slide.headlineLineOne}</span>
        </span>
        <span className="line-mask">
          <span data-headline-line className="italic text-pearl">
            {slide.headlineLineTwo}
          </span>
        </span>
      </p>
      <p
        data-hero-fade
        className="mt-6 max-w-[30rem] text-[0.98rem] leading-[1.75] text-ivory/88 sm:mt-8 sm:text-[1.05rem]"
      >
        {slide.description}
      </p>
      <div data-hero-fade className="mt-8 flex flex-wrap items-center gap-5 sm:mt-10">
        <PremiumButton onClick={onExplore}>{explore.action === "villas" ? slide.cta : explore.label}</PremiumButton>
      </div>
    </div>
  );
}
