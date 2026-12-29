"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  experiences,
  experiencesClosing,
  experiencesIntro,
} from "@/data/experiences";
import { unsplashLoader } from "@/lib/imageLoader";
import { cx } from "@/lib/utils";
import { gsap, registerGsap, ScrollTrigger, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  ExperienceDetails,
  ExperienceEnquiry,
} from "./ExperienceOverlays";

const TOTAL = experiences.length;
const pad = (n: number) => String(n).padStart(2, "0");

export function ExperiencesSection({
  onOverlayChange,
}: {
  onOverlayChange: (open: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryInitial, setEnquiryInitial] = useState("");

  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const imgRefs = useRef<(HTMLElement | null)[]>([]);
  const captionRefs = useRef<(HTMLElement | null)[]>([]);
  const galleryRef = useRef<HTMLDivElement>(null);
  const galleryItemRefs = useRef<(HTMLElement | null)[]>([]);
  const progressRefs = useRef<(HTMLElement | null)[]>([]);
  const routeRefs = useRef<(SVGPathElement | null)[]>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const distanceRef = useRef(0);
  const activeRef = useRef(0);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const detail =
    experiences.find((e) => e.id === detailId) ?? experiences[0];
  const overlayOpen = detailId !== null || enquiryOpen;

  useEffect(() => {
    onOverlayChange(overlayOpen);
  }, [overlayOpen, onOverlayChange]);

  /* Direct #experiences loads land before pinned sections above settle,
     so re-anchor once layout settles (same as dining/wellness). */
  useEffect(() => {
    if (window.location.hash !== "#experiences") return;
    const t = setTimeout(() => {
      rootRef.current?.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    }, 900);
    return () => clearTimeout(t);
  }, []);

  const setProgressVisuals = useCallback((progress: number) => {
    progressRefs.current.forEach((el) => {
      if (el) el.style.transform = `scaleX(${progress})`;
    });
    routeRefs.current.forEach((path) => {
      if (!path) return;
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len * (1 - progress)}`;
    });
  }, []);

  const updateActive = useCallback((index: number) => {
    if (index !== activeRef.current) {
      activeRef.current = index;
      setActive(index);
    }
  }, []);

  /* Desktop pinned horizontal journey */
  useGSAP(
    () => {
      registerGsap();
      if (reduced) return;
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (min-height: 640px) and (hover: hover)",
        () => {
          const pin = pinRef.current;
          const track = trackRef.current;
          if (!pin || !track) return;
          const distance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth);
          const tween = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: pin,
              start: "top top",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              // Refresh after the Day pin above so its spacer is counted
              // in this trigger's start position.
              refreshPriority: -1,
              invalidateOnRefresh: true,
              onRefresh: (self) => {
                distanceRef.current = distance();
                triggerRef.current = self;
              },
              onUpdate: (self) => {
                const d = distance();
                distanceRef.current = d;
                const x = self.progress * d;
                setProgressVisuals(self.progress);
                let nearest = 0;
                let best = Infinity;
                itemRefs.current.forEach((item, i) => {
                  if (!item) return;
                  const center =
                    item.offsetLeft + item.offsetWidth / 2 - x;
                  const rel = (center - window.innerWidth * 0.38) / window.innerWidth;
                  const dist = Math.abs(rel);
                  if (dist < best) {
                    best = dist;
                    nearest = i;
                  }
                  const img = imgRefs.current[i];
                  if (img) {
                    const clamped = Math.max(-1, Math.min(1, rel));
                    img.style.transform = `translateX(${clamped * -22}px) scale(1.12)`;
                  }
                  const cap = captionRefs.current[i];
                  if (cap) {
                    cap.style.opacity = String(
                      Math.max(0.35, 1 - Math.min(1, dist) * 0.65),
                    );
                  }
                });
                updateActive(nearest);
              },
            },
          });
          triggerRef.current = tween.scrollTrigger ?? null;
          distanceRef.current = distance();
          setProgressVisuals(0);
          return () => {
            triggerRef.current = null;
          };
        },
      );
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  /* Intro reveal */
  useGSAP(
    () => {
      registerGsap();
      if (reduced) return;
      gsap.from(".exp-intro-line > span", {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.12,
        ease: "power4.out",
        scrollTrigger: { trigger: ".exp-intro", start: "top 78%" },
      });
      gsap.from(".exp-intro-fade", {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".exp-intro", start: "top 78%" },
      });
      gsap.from(".exp-route-intro path", {
        strokeDashoffset: 600,
        duration: 2,
        ease: "power2.inOut",
        scrollTrigger: { trigger: ".exp-intro", start: "top 75%" },
      });
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  const scrollDesktopTo = useCallback((index: number) => {
    const trigger = triggerRef.current;
    const item = itemRefs.current[index];
    if (!trigger || !item) return false;
    const d = distanceRef.current;
    if (!d) return false;
    const targetX =
      item.offsetLeft + item.offsetWidth / 2 - window.innerWidth * 0.38;
    const progress = Math.max(0, Math.min(1, targetX / d));
    window.scrollTo({
      top: trigger.start + progress * (trigger.end - trigger.start),
      behavior: "smooth",
    });
    return true;
  }, []);

  const scrollGalleryTo = useCallback((index: number) => {
    const gallery = galleryRef.current;
    const item = galleryItemRefs.current[index];
    if (!gallery || !item) return;
    gallery.scrollTo({
      left: item.offsetLeft - (gallery.clientWidth - item.clientWidth) / 2,
      behavior: "smooth",
    });
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(TOTAL - 1, index));
      if (!scrollDesktopTo(clamped)) scrollGalleryTo(clamped);
    },
    [scrollDesktopTo, scrollGalleryTo],
  );

  const skip = useCallback(() => {
    document
      .getElementById("experiences-closing")
      ?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const openDetail = (id: string, el: HTMLElement) => {
    lastTriggerRef.current = el;
    setDetailId(id);
  };
  const closeDetail = useCallback(() => {
    setDetailId(null);
    requestAnimationFrame(() =>
      lastTriggerRef.current?.focus({ preventScroll: true }),
    );
  }, []);
  const openEnquiry = (id = "") => {
    setEnquiryInitial(id);
    setDetailId(null);
    setEnquiryOpen(true);
  };

  /* Mobile gallery scroll → progress + active */
  const onGalleryScroll = () => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    const max = gallery.scrollWidth - gallery.clientWidth;
    setProgressVisuals(max > 0 ? gallery.scrollLeft / max : 0);
    let nearest = 0;
    let best = Infinity;
    galleryItemRefs.current.forEach((item, i) => {
      if (!item) return;
      const center =
        item.offsetLeft + item.clientWidth / 2 - gallery.scrollLeft;
      const dist = Math.abs(center - gallery.clientWidth / 2);
      if (dist < best) {
        best = dist;
        nearest = i;
      }
    });
    updateActive(nearest);
  };

  /* Explore cursor (desktop hover only) */
  useEffect(() => {
    if (reduced) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    const cursor = cursorRef.current;
    const pin = pinRef.current;
    if (!cursor || !pin) return;
    registerGsap();
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    pin.addEventListener("pointermove", move);
    return () => pin.removeEventListener("pointermove", move);
  }, [reduced]);

  const showCursor = (show: boolean) => {
    const cursor = cursorRef.current;
    if (!cursor || reduced) return;
    gsap.to(cursor, {
      opacity: show ? 1 : 0,
      scale: show ? 1 : 0.7,
      duration: 0.35,
      ease: "power3.out",
    });
  };

  const accent = experiences[active].accentColour;

  const progressBar = (slot: number) => (
    <div className="flex items-center gap-5">
      <p className="font-display text-xl tabular-nums text-ocean" aria-live="off">
        {pad(active + 1)}
        <span className="mx-1 text-ocean/40">/</span>
        <span className="text-ocean/50">{pad(TOTAL)}</span>
      </p>
      <div className="relative min-w-0 flex-1">
        <svg
          aria-hidden
          viewBox="0 0 600 24"
          preserveAspectRatio="none"
          className="h-6 w-full overflow-visible"
        >
          <path
            d="M4 16 C 110 4, 190 22, 300 12 S 500 4, 596 14"
            fill="none"
            stroke="#D8D4C9"
            strokeWidth="1"
          />
          <path
            ref={(el) => {
              routeRefs.current[slot] = el;
            }}
            d="M4 16 C 110 4, 190 22, 300 12 S 500 4, 596 14"
            fill="none"
            stroke="#B69865"
            strokeWidth="1.5"
          />
          {experiences.map((e, i) => (
            <circle
              key={e.id}
              cx={4 + (592 * i) / (TOTAL - 1)}
              cy={i % 2 ? 9 : 15}
              r={i === active ? 4 : 2.5}
              fill={i === active ? accent : "#B69865"}
              className="transition-all duration-500"
            />
          ))}
        </svg>
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-gold-deep/0"
          ref={(el) => {
            progressRefs.current[slot] = el;
          }}
        />
      </div>
      <p className="label-caps hidden shrink-0 sm:block" style={{ color: accent }}>
        {experiences[active].category}
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          aria-label="Previous destination"
          disabled={active === 0}
          onClick={() => goTo(active - 1)}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ocean/25 text-ocean transition-colors hover:bg-ocean hover:text-ivory disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ocean"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Next destination"
          disabled={active === TOTAL - 1}
          onClick={() => goTo(active + 1)}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ocean/25 text-ocean transition-colors hover:bg-ocean hover:text-ivory disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ocean"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        </button>
      </div>
    </div>
  );

  const itemCaption = (e: (typeof experiences)[number]) => (
    <>
      <p className="label-caps" style={{ color: e.accentColour }}>
        {e.number} <span className="mx-1 text-ocean/35">/</span> {e.category}
      </p>
      <h3 className="font-display mt-1.5 text-[clamp(1.9rem,2.8vw,2.9rem)] font-light leading-[1.05] text-ocean">
        {e.title}
      </h3>
      <p className="label-caps mt-2 text-ocean/55">{e.location}</p>
      <p className="mt-3 max-w-[26rem] text-[0.95rem] leading-relaxed text-body-green">
        {e.shortDescription}
      </p>
      <span className="mt-4 inline-flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-ocean">
        Discover Experience
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={1.5}
          aria-hidden
        />
      </span>
    </>
  );

  return (
    <section
      ref={rootRef}
      id="experiences"
      aria-labelledby="experiences-heading"
      className="relative bg-[#F5F2EB] text-ocean"
    >
      {/* subtle destination tint */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-colors duration-1000"
        style={{ backgroundColor: `${accent}14` }}
      />

      {/* ── Intro ─────────────────────────────────────────────── */}
      <div className="exp-intro relative px-[var(--page-pad)] pb-14 pt-24 sm:pt-32 lg:pb-20">
        <div className="mx-auto grid max-w-[2560px] gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="exp-intro-fade label-caps flex items-center gap-4 text-gold-deep">
              <span aria-hidden className="h-px w-10 bg-gold-deep/70" />
              {experiencesIntro.label}
            </p>
            <h2
              id="experiences-heading"
              className="font-display mt-6 text-[clamp(2.9rem,8vw,7.5rem)] font-light leading-[1.0] tracking-[-0.01em]"
            >
              <span className="line-mask exp-intro-line">
                <span>{experiencesIntro.heading}</span>
              </span>
              <span className="line-mask exp-intro-line">
                <span className="italic text-moss">
                  {experiencesIntro.headingSecond}
                </span>
              </span>
            </h2>
          </div>
          <div className="flex flex-col justify-end lg:col-span-5 lg:pb-3 lg:pl-10">
            <svg
              aria-hidden
              viewBox="0 0 320 70"
              className="exp-route-intro mb-8 hidden w-72 max-w-full lg:block"
            >
              <path
                d="M6 58 C 70 14, 130 64, 190 30 S 290 12, 314 26"
                fill="none"
                stroke="#B69865"
                strokeWidth="1"
                strokeDasharray="600"
                strokeDashoffset="0"
              />
              {[6, 78, 138, 196, 256, 314].map((cx, i) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy={[58, 34, 48, 30, 20, 26][i]}
                  r={i === 0 ? 3.5 : 2.5}
                  fill="none"
                  stroke="#B69865"
                />
              ))}
            </svg>
            <p className="exp-intro-fade max-w-[30rem] text-base leading-[1.8] text-body-green sm:text-[1.05rem]">
              {experiencesIntro.description}
            </p>
            <div className="exp-intro-fade mt-8 flex flex-wrap items-center gap-8">
              <button
                type="button"
                onClick={() => goTo(0)}
                className="link-line group inline-flex min-h-11 cursor-pointer items-center gap-3 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ocean"
              >
                {experiencesIntro.action}
                <ArrowDown
                  className="h-4 w-4 transition-transform group-hover:translate-y-1"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </button>
              <p className="label-caps text-ocean/45">
                {experiencesIntro.hint}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Desktop pinned journey ────────────────────────────── */}
      <div
        ref={pinRef}
        className={cx(
          "relative hidden h-[100svh] flex-col justify-start overflow-hidden pt-[calc(var(--nav-h)+2rem)]",
          !reduced && "lg:flex [@media(max-height:639px)]:!hidden",
        )}
      >
        <div
          ref={trackRef}
          className="flex w-max items-start gap-[4.5vw] px-[var(--page-pad)] will-change-transform"
        >
          {experiences.map((e, i) => (
            <article
              key={e.id}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className="shrink-0"
              style={{
                width: `${e.frameWidthVw}vw`,
                marginTop: e.frameOffsetY,
              }}
            >
              <button
                type="button"
                aria-label={`Discover ${e.title}, ${e.location}`}
                onClick={(ev) => openDetail(e.id, ev.currentTarget)}
                onFocus={() => scrollDesktopTo(i)}
                onMouseEnter={() => showCursor(true)}
                onMouseLeave={() => showCursor(false)}
                className="group block w-full cursor-pointer text-left"
              >
                <span
                  className="relative block overflow-hidden"
                  style={{
                    aspectRatio: e.frameAspect,
                    maxHeight: "44svh",
                  }}
                >
                  <span
                    ref={(el) => {
                      imgRefs.current[i] = el;
                    }}
                    className="absolute inset-0 block will-change-transform"
                    style={{ transform: "scale(1.12)" }}
                  >
                    <Image
                      loader={unsplashLoader}
                      src={e.desktopImage}
                      alt={e.imageAlt}
                      fill
                      sizes={`${Math.ceil(e.frameWidthVw)}vw`}
                      loading={i < 2 ? "eager" : "lazy"}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      style={{ objectPosition: e.imagePosition }}
                    />
                  </span>
                  <span
                    aria-hidden
                    className="font-display absolute left-5 top-4 text-2xl italic text-ivory/90 drop-shadow"
                  >
                    {e.number}
                  </span>
                </span>
                <span
                  ref={(el) => {
                    captionRefs.current[i] = el;
                  }}
                  className="mt-6 block transition-opacity duration-300"
                >
                  {itemCaption(e)}
                </span>
              </button>
            </article>
          ))}
          <div aria-hidden className="w-[6vw] shrink-0" />
        </div>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#F5F2EB] via-[#F5F2EB]/90 to-transparent px-[var(--page-pad)] pb-4 pt-6">
          <div className="mx-auto max-w-[2560px]">
            {progressBar(0)}
            <div className="mt-1 flex justify-end">
              <button
                type="button"
                onClick={skip}
                className="link-line min-h-11 cursor-pointer text-[0.68rem] uppercase tracking-[0.24em] text-ocean/55 transition-colors hover:text-ocean"
              >
                Skip Experiences →
              </button>
            </div>
          </div>
        </div>

        {/* Explore cursor */}
        <div
          ref={cursorRef}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-40 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/70 bg-evergreen/35 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-ivory opacity-0 backdrop-blur-[2px]"
          style={{ marginLeft: "-2.5rem", marginTop: "-2.5rem" }}
        >
          Explore ↗
        </div>
      </div>

      {/* ── Mobile / touch swipe gallery ──────────────────────── */}
      <div
        className={cx(
          "relative pb-4",
          !reduced && "lg:hidden [@media(min-width:1024px)_and_(max-height:639px)]:block",
        )}
      >
        <div
          ref={galleryRef}
          onScroll={onGalleryScroll}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Sri Lanka experiences gallery"
        >
          {experiences.map((e, i) => (
            <article
              key={e.id}
              ref={(el) => {
                galleryItemRefs.current[i] = el;
              }}
              className="w-[84vw] max-w-[26rem] shrink-0 snap-center sm:w-[62vw]"
            >
              <button
                type="button"
                aria-label={`Discover ${e.title}, ${e.location}`}
                onClick={(ev) => openDetail(e.id, ev.currentTarget)}
                className="group block w-full cursor-pointer text-left"
              >
                <span className="relative block aspect-[4/5] overflow-hidden">
                  <Image
                    loader={unsplashLoader}
                    src={e.mobileImage}
                    alt={e.imageAlt}
                    fill
                    sizes="84vw"
                    loading={i < 2 ? "eager" : "lazy"}
                    className="object-cover"
                    style={{ objectPosition: e.imagePosition }}
                  />
                  <span
                    aria-hidden
                    className="font-display absolute left-4 top-3 text-xl italic text-ivory/90 drop-shadow"
                  >
                    {e.number}
                  </span>
                </span>
                <span className="mt-5 block">{itemCaption(e)}</span>
              </button>
            </article>
          ))}
          <div aria-hidden className="w-2 shrink-0" />
        </div>
        <div className="px-5 pt-5">{progressBar(1)}</div>
      </div>

      {/* ── Closing enquiry invitation ────────────────────────── */}
      <div
        id="experiences-closing"
        className="relative px-[var(--page-pad)] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[2560px] border-t border-[#D8D4C9] pt-16 lg:flex lg:items-end lg:justify-between lg:gap-16">
          <div>
            <p className="label-caps flex items-center gap-4 text-gold-deep">
              <span aria-hidden className="h-px w-10 bg-gold-deep/70" />
              {experiencesClosing.label}
            </p>
            <h3 className="font-display mt-6 text-[clamp(2.6rem,6vw,5.5rem)] font-light leading-[1.02]">
              {experiencesClosing.heading}{" "}
              <span className="italic text-moss">
                {experiencesClosing.headingSecond}
              </span>
            </h3>
            <p className="mt-6 max-w-[32rem] text-base leading-[1.8] text-body-green">
              {experiencesClosing.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openEnquiry("")}
            className="btn-fill group mt-10 inline-flex min-h-14 shrink-0 cursor-pointer items-center gap-3 bg-ocean px-8 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ivory transition-colors hover:text-ocean lg:mt-0"
          >
            {experiencesClosing.action}
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              strokeWidth={1.5}
              aria-hidden
            />
          </button>
        </div>
      </div>

      <ExperienceDetails
        experience={detail}
        open={detailId !== null}
        onClose={closeDetail}
        onEnquire={openEnquiry}
        onNavigate={(id) => setDetailId(id)}
      />
      <ExperienceEnquiry
        open={enquiryOpen}
        initialId={enquiryInitial}
        onClose={() => setEnquiryOpen(false)}
      />
    </section>
  );
}
