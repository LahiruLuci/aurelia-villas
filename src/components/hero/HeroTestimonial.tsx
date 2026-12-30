"use client";
import { siteConfig } from "@/config/site";

import { testimonialLabel, testimonialSampleNote } from "@/data/testimonials";
import type { Testimonial } from "@/types/hero";

export function HeroTestimonial({
  testimonial,
  onHoverChange,
}: {
  testimonial: Testimonial;
  onHoverChange: (hovering: boolean) => void;
}) {
  return (
    <figure
      data-hero-testimonial
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      onFocus={() => onHoverChange(true)}
      onBlur={() => onHoverChange(false)}
      className="relative max-w-[24rem] border-t border-ivory/25 pt-6 lg:border-t-0 lg:pt-0"
    >
      <figcaption className="label-caps mb-4 flex items-center gap-4 text-gold-light">
        <span className="h-px w-10 bg-gold/80" aria-hidden />
        {testimonialLabel}
      </figcaption>
      <div key={testimonial.author} data-testimonial-body>
        <blockquote className="testimonial-quote font-display font-light italic text-ivory">
          <span aria-hidden className="mr-1 text-gold-light">“</span>
          {testimonial.quote}
          <span aria-hidden className="text-gold-light">”</span>
        </blockquote>
        <div data-testimonial-author className="mt-5">
          <p className="text-sm font-medium tracking-wide text-ivory">
            {testimonial.author}
          </p>
          <p className="mt-0.5 text-[0.8rem] tracking-wide text-ivory/75">
            {testimonial.country}
            {siteConfig.isDemo && (
              <span className="mx-2 text-gold/80" aria-hidden>·</span>
            )}
            {siteConfig.isDemo && (
              <span className="italic">{testimonialSampleNote}</span>
            )}
          </p>
        </div>
      </div>
    </figure>
  );
}
