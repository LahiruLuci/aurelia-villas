"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig, sections } from "@/config/site";
import { firstSection } from "@/config/navigation";
import { heroSlides } from "@/data/heroSlides";
import { testimonials } from "@/data/testimonials";
import { EASE, gsap, registerGsap, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { HeroMedia } from "./HeroMedia";
import { HeroContent } from "./HeroContent";
import { HeroTestimonial } from "./HeroTestimonial";
import { HeroControls } from "./HeroControls";

export function HeroSection({
  overlaysOpen,
  onExplore,
}: {
  /** Pause autoplay while the menu or a panel is open. */
  overlaysOpen: boolean;
  onExplore: () => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [reading, setReading] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [inView, setInView] = useState(true);
  const reduced = useReducedMotion();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const firstRender = useRef(true);

  const total = heroSlides.length;
  const slide = heroSlides[index];
  const review = sections.testimonials && (siteConfig.isDemo || siteConfig.verifiedReviews)
    && testimonials[slide.testimonialIndex];
  const paused =
    userPaused || reading || tabHidden || !inView || overlaysOpen || reduced;

  const goTo = useCallback(
    (next: number) => {
      setIndex(((next % total) + total) % total);
      setCycle((c) => c + 1);
    },
    [total],
  );
  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);
  const goPrev = useCallback(() => goTo(index - 1), [goTo, index]);

  /* Pause when the tab is hidden or the hero leaves the viewport. */
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    const el = rootRef.current;
    let io: IntersectionObserver | undefined;
    if (el && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { threshold: 0.25 },
      );
      io.observe(el);
    }
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  /* Entrance + per-slide choreography. Initial states are set here only,
     so server-rendered content is never permanently hidden. */
  useGSAP(
    () => {
      registerGsap();
      const root = rootRef.current;
      if (!root) return;
      const lines = root.querySelectorAll("[data-headline-line]");
      const fades = root.querySelectorAll("[data-hero-fade]");
      const testimonial = root.querySelector("[data-testimonial-body]");
      const author = root.querySelector("[data-testimonial-author]");
      const activeMedia = root.querySelector(
        `[data-slide-media="${index}"] [data-kenburns]`,
      );

      if (reduced) {
        gsap.set([lines, fades, testimonial, author].filter(Boolean), { clearProps: "all" });
        return;
      }

      const first = firstRender.current;
      firstRender.current = false;
      const tl = gsap.timeline({ defaults: { ease: EASE.soft } });

      if (activeMedia) {
        tl.fromTo(
          activeMedia,
          { scale: first ? 1.09 : 1.07 },
          { scale: 1.015, duration: first ? 2.4 : 1.8, ease: EASE.out },
          0,
        ).to(
          activeMedia,
          { scale: 1.06, duration: siteConfig.hero.autoplaySeconds + 3, ease: "none" },
          first ? 2.4 : 1.8,
        );
      }
      if (first) {
        tl.from(
          document.querySelector("[data-nav]"),
          { y: -28, opacity: 0, duration: 1, ease: EASE.out },
          0.15,
        );
      }
      tl.fromTo(
        lines,
        { yPercent: 115 },
        { yPercent: 0, duration: 0.85, stagger: 0.09, ease: EASE.expo },
        first ? 0.15 : 0.05,
      )
        .fromTo(
          fades,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.12 },
          first ? 0.35 : 0.2,
        );
      if (!testimonial || !author) return;
      tl.fromTo(
          testimonial,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 1 },
          first ? 0.4 : 0.22,
        )
        .fromTo(
          author,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8 },
          first ? 0.52 : 0.32,
        );
    },
    { scope: rootRef, dependencies: [index, reduced] },
  );

  /* Scroll-driven hero: gentle parallax + content drift (no hijacking). */
  useGSAP(
    () => {
      registerGsap();
      if (reduced || !rootRef.current) return;
      gsap.to("[data-hero-scroll]", {
        y: -70,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to("[data-hero-media]", {
        yPercent: 7,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  /* Pointer parallax — desktop fine pointers only, no React state per move. */
  const onPointerMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    const media = rootRef.current?.querySelector("[data-hero-media]");
    if (!media) return;
    registerGsap();
    const x = (e.clientX / window.innerWidth - 0.5) * -20;
    const y = (e.clientY / window.innerHeight - 0.5) * -14;
    gsap.to(media, { x, y, duration: 1.1, ease: EASE.out, overwrite: "auto" });
  };
  const onPointerLeave = () => {
    const media = rootRef.current?.querySelector("[data-hero-media]");
    if (!media || reduced) return;
    registerGsap();
    gsap.to(media, { x: 0, y: 0, duration: 1.4, ease: EASE.out, overwrite: "auto" });
  };

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={siteConfig.fullName}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onTouchStart={(e) => {
        const finger = e.touches[0];
        touchStart.current = e.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        const end = e.changedTouches[0];
        touchStart.current = null;
        if (!start || !end || e.touches.length) return;
        const dx = start.x - end.clientX;
        if (Math.abs(dx) <= Math.max(48, Math.abs(start.y - end.clientY) * 1.4)) return;
        if (dx > 0) goNext();
        else goPrev();
      }}
      onFocus={(e) => {
        // Do not replace a focused slide link during keyboard navigation.
        if (e.target.closest("[data-hero-content]")) setUserPaused(true);
      }}
      onKeyDown={(e) => {
        if (!(e.target instanceof Element) || !e.target.closest('[role="group"]')) return;
        if (e.key === "ArrowRight") goNext();
        if (e.key === "ArrowLeft") goPrev();
      }}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-evergreen text-ivory"
    >
      <HeroMedia active={index} />
      {/* Screen-reader description of the active photograph */}
      <p className="sr-only">{slide.image.alt}</p>

      <div
        data-hero-scroll
        className="relative z-10 mx-auto flex w-full max-w-[2560px] flex-1 flex-col justify-end px-[var(--page-pad)] pb-8 pt-[calc(var(--nav-h)+env(safe-area-inset-top)+2.5rem)] sm:pb-10 lg:pb-12"
      >
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(19rem,0.75fr)] lg:gap-16 xl:gap-24">
          <HeroContent key={`content-${slide.id}`} slide={slide} onExplore={onExplore} />
          {review && (
            <div className="lg:justify-self-end lg:pb-2">
              <HeroTestimonial
                testimonial={review}
                onHoverChange={setReading}
              />
            </div>
          )}
        </div>

        {/* Bottom bar: controls · scroll cue */}
        <div className="relative mt-10 flex items-center justify-between gap-6 border-t border-ivory/18 pt-5 sm:mt-12">
          <HeroControls
            index={index}
            total={total}
            paused={paused}
            reduced={reduced}
            autoplaySeconds={siteConfig.hero.autoplaySeconds}
            progressKey={`${index}-${cycle}`}
            onPrev={goPrev}
            onNext={goNext}
            onTogglePause={() => setUserPaused((p) => !p)}
            onProgressEnd={() => {
              if (!paused) goNext();
            }}
          />
          <a
            href={`#${firstSection}`}
            className="group absolute left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
            aria-label="Scroll to discover"
          >
            <span className="label-caps !text-[0.58rem] text-ivory/70 transition-colors group-hover:text-ivory">
              Scroll to Discover
            </span>
            <span className="scroll-line block h-10 w-px bg-gold-light/80" aria-hidden />
          </a>
          <p className="label-caps hidden !text-[0.58rem] text-ivory/55 lg:block">
            {siteConfig.location}
          </p>
        </div>
      </div>
    </section>
  );
}
