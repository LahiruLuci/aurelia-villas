"use client";
import { siteConfig } from "@/config/site";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, registerGsap, EASE } from "@/lib/animations";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { dayChapters, dayIntro } from "@/data/dayExperience";
import {
  chapterAt,
  clamp01,
  formatClock,
  layerOpacities,
  minutesAt,
} from "@/lib/dayInterpolation";

/**
 * Phase 04 — A DAY AT AURELIA.
 * One normalized progress (0..1) drives photograph blending, clock,
 * chapter text and timeline. Scroll (pinned ScrollTrigger), timeline
 * drag/click and keyboard all write through the same scroll position,
 * so there is a single source of truth. Per-frame updates go through
 * refs/DOM setters; React state changes only on chapter boundaries.
 * The supplied photographs already contain sky, stars, villa lights
 * and pool reflections — no duplicated environmental effects.
 */
export function DayExperience() {
  const reduced = useReducedMotion();
  const [chapter, setChapter] = useState(0);
  const [near, setNear] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clockRef = useRef<HTMLSpanElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const chapterTextRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const progressRef = useRef(0);
  const chapterRef = useRef(0);
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);
  const draggingRef = useRef(false);

  const applyProgress = useCallback((p: number) => {
    const progress = clamp01(p);
    progressRef.current = progress;
    const opacities = layerOpacities(progress);
    layerRefs.current.forEach((el, i) => {
      if (el) el.style.opacity = String(opacities[i]);
    });
    if (cameraRef.current) {
      cameraRef.current.style.transform = `scale(${1 + progress * 0.045})`;
    }
    const clock = formatClock(minutesAt(progress));
    if (clockRef.current) clockRef.current.textContent = clock;
    if (handleRef.current) handleRef.current.style.left = `${progress * 100}%`;
    if (progressLineRef.current) {
      progressLineRef.current.style.transform = `scaleX(${progress})`;
    }
    if (sliderRef.current) {
      sliderRef.current.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      const ch = dayChapters[chapterRef.current];
      sliderRef.current.setAttribute("aria-valuetext", `${clock}, ${ch.name}`);
    }
    const next = chapterAt(progress, chapterRef.current);
    if (next !== chapterRef.current) {
      chapterRef.current = next;
      setChapter(next);
    }
  }, []);

  /* Lazy-load remaining states when the section approaches. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Scroll choreography: intro reveal, photo expansion, pinned time. */
  useEffect(() => {
    registerGsap();
    gsap.registerPlugin(ScrollToPlugin);
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(photoWrapRef.current, { clipPath: "inset(0% 0% 0% 0%)" });
        applyProgress(progressRef.current);
        return;
      }

      /* Intro heading masked reveal */
      gsap.fromTo(
        ".day-intro-line > span",
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.15,
          ease: EASE.expo,
          stagger: 0.12,
          scrollTrigger: { trigger: ".day-intro", start: "top 78%", once: true },
        },
      );
      gsap.fromTo(
        ".day-intro-fade",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: EASE.out,
          stagger: 0.1,
          scrollTrigger: { trigger: ".day-intro", start: "top 78%", once: true },
        },
      );

      /* Photograph expands from contained to full-bleed as stage arrives */
      gsap.fromTo(
        photoWrapRef.current,
        { clipPath: "inset(7% 5% 7% 5% round 4px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top bottom",
            end: "top top",
            scrub: 0.6,
          },
        },
      );

      /* Pinned time-of-day scrub; shorter distance on mobile */
      const mm = gsap.matchMedia();
      const pin = (distance: string) => ({
        trigger: stage,
        start: "top top",
        end: distance,
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self: ScrollTrigger) => applyProgress(self.progress),
        onRefresh: (self: ScrollTrigger) => {
          triggerRef.current = self;
        },
      });
      mm.add("(min-width: 768px)", () => {
        triggerRef.current = ScrollTrigger.create(pin("+=260%"));
      });
      mm.add("(max-width: 767px)", () => {
        triggerRef.current = ScrollTrigger.create(pin("+=150%"));
      });
    }, section);

    return () => {
      ctx.revert();
      triggerRef.current = null;
    };
  }, [reduced, applyProgress]);

  /* Chapter text masked reveal on boundary change */
  const firstChapter = useRef(true);
  useEffect(() => {
    if (firstChapter.current) {
      firstChapter.current = false;
      return;
    }
    if (reduced || !chapterTextRef.current) return;
    const targets = chapterTextRef.current.querySelectorAll(".day-chapter-anim");
    gsap.fromTo(
      targets,
      { y: 34, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: EASE.soft, stagger: 0.08, overwrite: true },
    );
  }, [chapter, reduced]);

  const scrollToProgress = useCallback(
    (p: number, animate: boolean) => {
      const target = clamp01(p);
      scrollTweenRef.current?.kill();
      const trigger = triggerRef.current;
      if (!trigger || reduced) {
        applyProgress(target);
        return;
      }
      const y = trigger.start + target * (trigger.end - trigger.start);
      if (animate) {
        scrollTweenRef.current = gsap.to(window, {
          scrollTo: { y, autoKill: false },
          duration: 1.15,
          ease: "power2.inOut",
        });
      } else {
        window.scrollTo(0, y);
      }
    },
    [applyProgress, reduced],
  );

  const onTimelinePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = clamp01((e.clientX - rect.left) / rect.width);
    if (e.type === "pointerdown") {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      scrollTweenRef.current?.kill();
      scrollToProgress(ratio, false);
    } else if (e.type === "pointermove" && draggingRef.current) {
      scrollToProgress(ratio, false);
    } else if (e.type === "pointerup" || e.type === "pointercancel") {
      draggingRef.current = false;
    }
  };

  const onSliderKey = (e: React.KeyboardEvent) => {
    const step = 0.25;
    const current = progressRef.current;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(1, Math.round(current / step) * step + step);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(0, Math.round(current / step) * step - step);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 1;
    if (next !== null) {
      e.preventDefault();
      scrollToProgress(next, true);
    }
  };

  const skip = () => {
    scrollTweenRef.current?.kill();
    const next = sectionRef.current?.nextElementSibling ?? document.getElementById("contact");
    if (next) {
      if (reduced) {
        next.scrollIntoView({ behavior: "instant" });
        return;
      }
      const y = next.getBoundingClientRect().top + window.scrollY;
      gsap.to(window, { scrollTo: { y, autoKill: false }, duration: 0.9, ease: "power2.inOut" });
    }
  };

  const active = dayChapters[chapter];
  /* Stronger local contrast in bright states, gentler at night */
  const shade = chapter === 1 ? 0.52 : chapter === 4 ? 0.34 : 0.44;

  return (
    <section
      ref={sectionRef}
      id="a-day-at-aurelia"
      aria-label={`A day at ${siteConfig.brand}`}
      className="bg-ivory text-ocean"
    >
      {/* Editorial entrance */}
      <div className="day-intro px-[var(--page-pad)] pb-10 pt-24 text-center md:pb-14 md:pt-36">
        <p className="day-intro-fade label-caps text-gold-deep">
          <span className="mr-3 inline-block h-px w-10 align-middle bg-gold-deep/70" aria-hidden />
          {dayIntro.label}
          <span className="ml-3 inline-block h-px w-10 align-middle bg-gold-deep/70" aria-hidden />
        </p>
        <h2 className="mt-6 font-display font-light leading-[1.0] tracking-[-0.015em] text-[clamp(3rem,1.6rem+4.6vw,7rem)]">
          <span className="line-mask day-intro-line">
            <span>{dayIntro.heading}</span>
          </span>
          <span className="line-mask day-intro-line">
            <span className="italic text-moss">{dayIntro.headingItalic}</span>
          </span>
        </h2>
        <p className="day-intro-fade mx-auto mt-6 max-w-[540px] text-[15px] leading-[1.8] text-body-green md:text-[17px]">
          {dayIntro.description}
        </p>
        <p className="day-intro-fade label-caps mt-8 text-ocean/75">
          {dayIntro.hint}
          <span className="scroll-line mx-auto mt-3 block h-10 w-px bg-gold-deep/70" aria-hidden />
        </p>
      </div>

      {/* Immersive stage */}
      <div ref={stageRef} className="relative h-[100svh] min-h-[540px] overflow-hidden bg-evergreen">
        <div ref={photoWrapRef} className="absolute inset-0" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
          <div ref={cameraRef} className="absolute inset-0 will-change-transform">
            {dayChapters.map((ch, i) => (
              <div
                key={ch.id}
                ref={(el) => {
                  layerRefs.current[i] = el;
                }}
                className="absolute inset-0"
                style={{ opacity: i === 0 ? 1 : 0 }}
                aria-hidden={i !== 0}
              >
                <picture>
                  <source media="(max-width: 767px)" srcSet={ch.mobileImage} />
                  {/* Plain img: local files, identical crop every layer. */}
                  <img
                    src={ch.image}
                    alt={
                      i === 0
                        ? "Private tropical villa with infinity pool and coconut palm beside the ocean at dawn"
                        : ""
                    }
                    width={1672}
                    height={941}
                    loading={near ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    className="h-full w-full select-none object-cover object-center"
                  />
                </picture>
              </div>
            ))}
          </div>

          {/* Localized readability gradients (strength varies by state) */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-40 transition-opacity duration-700"
            style={{
              background: "linear-gradient(to bottom, rgba(8,26,25,0.55), transparent)",
              opacity: shade + 0.25,
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] transition-opacity duration-700"
            style={{
              background:
                "linear-gradient(to top, rgba(8,26,25,0.78), rgba(8,26,25,0.32) 55%, transparent)",
              opacity: shade + 0.45,
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-[55%] transition-opacity duration-700"
            style={{
              background: "linear-gradient(to right, rgba(8,26,25,0.38), transparent)",
              opacity: shade,
            }}
            aria-hidden
          />
        </div>

        {/* Interface */}
        <div
          className="absolute inset-0 flex flex-col justify-between px-[var(--page-pad)] pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[calc(var(--nav-h)+1rem)] transition-colors duration-700"
          style={{ color: active.ink }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label-caps">A Day at {siteConfig.brand}</p>
              <p className="label-caps mt-2 opacity-75">{siteConfig.locationLabel}</p>
            </div>
            <div className="text-right">
              <span
                ref={clockRef}
                className="font-display text-2xl font-light tabular-nums md:text-3xl"
              >
                06:12 AM
              </span>
              <p className="label-caps mt-1 opacity-80" aria-live="polite">
                {active.label}
              </p>
            </div>
          </div>

          <div>
            <div ref={chapterTextRef} className="max-w-[640px]">
              <h3
                key={`h-${active.id}`}
                className="day-chapter-anim font-display font-light leading-[1.02] tracking-[-0.015em] text-[clamp(2.5rem,1.4rem+4.2vw,7rem)]"
              >
                {active.heading}{" "}
                <span className="italic">{active.headingItalic}</span>
              </h3>
              <p
                key={`d-${active.id}`}
                className="day-chapter-anim mt-4 max-w-[420px] text-[15px] leading-[1.75] opacity-90 md:text-base"
              >
                {active.description}
              </p>
            </div>

            {/* Timeline */}
            <div className="mt-8 md:mt-10">
              <div
                ref={sliderRef}
                role="slider"
                tabIndex={0}
                aria-label="Time of day"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={0}
                aria-valuetext="06:12 AM, First Light"
                onKeyDown={onSliderKey}
                onPointerDown={onTimelinePointer}
                onPointerMove={onTimelinePointer}
                onPointerUp={onTimelinePointer}
                onPointerCancel={onTimelinePointer}
                className="relative mx-[10%] h-12 cursor-pointer sm:mx-0 touch-pan-y"
              >
                <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-ivory/40" aria-hidden />
                <div
                  ref={progressLineRef}
                  className="absolute inset-x-0 top-1/2 h-px origin-left -translate-y-1/2 bg-gold"
                  style={{ transform: "scaleX(0)" }}
                  aria-hidden
                />
                {dayChapters.map((ch, i) => (
                  <span
                    key={ch.id}
                    className={`absolute top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-500 ${
                      i <= chapter ? "border-gold bg-gold" : "border-ivory/80 bg-transparent"
                    }`}
                    style={{ left: `${(i / (dayChapters.length - 1)) * 100}%` }}
                    aria-hidden
                  />
                ))}
                <div
                  ref={handleRef}
                  className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ivory bg-ocean shadow-[0_2px_14px_rgba(0,0,0,0.45)]"
                  style={{ left: "0%" }}
                  aria-hidden
                >
                  <span className="absolute inset-[6px] rounded-full bg-gold" />
                </div>
              </div>

              <div className="relative mt-1 grid h-12 grid-cols-5 sm:block">
                {dayChapters.map((ch, i) => {
                  const pct = (i / (dayChapters.length - 1)) * 100;
                  const align =
                    i === 0
                      ? "translate-x-0 text-left"
                      : i === dayChapters.length - 1
                        ? "-translate-x-full text-right"
                        : "-translate-x-1/2 text-center";
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => scrollToProgress(i / (dayChapters.length - 1), true)}
                      aria-current={i === chapter ? "true" : undefined}
                      className={`day-stop min-h-11 min-w-0 py-1 transition-opacity duration-500 sm:absolute sm:top-0 sm:px-1 ${align} ${
                        i === chapter ? "opacity-100" : "opacity-90 hover:opacity-100"
                      }`}
                      style={{ left: `${pct}%` }}
                    >
                      <span className="label-caps block whitespace-nowrap">
                        <span className="md:hidden">{ch.shortName}</span>
                        <span className="hidden md:inline">{ch.name}</span>
                      </span>
                      <span className="mt-1 hidden whitespace-nowrap text-xs tabular-nums sm:block">
                        {formatClock(ch.minutes)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between">
                <p className="label-caps opacity-60 md:hidden">Drag to change the time</p>
                <span className="hidden md:block" />
                <button
                  type="button"
                  onClick={skip}
                  className="label-caps min-h-11 px-2 opacity-95 transition-opacity hover:opacity-100"
                >
                  Skip experience →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}