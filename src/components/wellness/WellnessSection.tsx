"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowRight } from "lucide-react";
import { wellnessIntro, wellnessRituals } from "@/data/wellness";
import { EASE, gsap, registerGsap } from "@/lib/animations";
import { unsplashLoader } from "@/lib/imageLoader";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cx } from "@/lib/utils";
import { BreathingMoment } from "./BreathingMoment";
import { RitualDetails, WellnessEnquiry } from "./WellnessOverlays";

/** Original fine-line palm frond, drawn once on entrance. */
function BotanicalFrond({ className }: { className?: string }) {
  const paths = [
    "M10 190 C 60 130, 110 70, 190 18",
    "M52 148 C 44 118, 48 92, 66 70",
    "M78 118 C 74 88, 84 60, 106 40",
    "M108 90 C 110 62, 124 38, 148 24",
    "M52 148 C 76 140, 98 142, 118 154",
    "M80 116 C 104 110, 126 114, 144 128",
    "M110 88 C 132 84, 152 90, 166 104",
  ];
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden
      className={className}
      data-botanical
    >
      {paths.map((d) => (
        <path
          key={d}
          d={d}
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
      ))}
      <circle cx="188" cy="20" r="2.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function WellnessSection({
  onOverlayChange,
}: {
  onOverlayChange: (open: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const infoRef = useRef<HTMLDivElement>(null);
  const selectorRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryRitual, setEnquiryRitual] = useState(wellnessRituals[0].id);
  const ritual = wellnessRituals[active];

  useEffect(() => {
    onOverlayChange(detailsOpen || enquiryOpen);
  }, [detailsOpen, enquiryOpen, onOverlayChange]);

  /* Direct #wellness entry: pinned sections above change page height
     after load, so re-anchor once layout settles (same as dining). */
  useEffect(() => {
    if (window.location.hash !== "#wellness") return;
    const t = window.setTimeout(() => {
      rootRef.current?.scrollIntoView({
        behavior: "instant" as ScrollBehavior,
      });
    }, 650);
    return () => window.clearTimeout(t);
  }, []);

  /* Entrance + parallax */
  useEffect(() => {
    registerGsap();
    if (reduced || !rootRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: "[data-wellness-intro]", start: "top 72%" },
        defaults: { ease: EASE.soft },
      });
      tl.fromTo(
        "[data-wellness-label]",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.8 },
      )
        .fromTo(
          "[data-wellness-heading] .line-mask > span",
          { yPercent: 110 },
          { yPercent: 0, duration: 1.05, stagger: 0.12 },
          "-=0.45",
        )
        .fromTo(
          "[data-arch]",
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.35, ease: EASE.inOut },
          "-=0.85",
        )
        .fromTo(
          "[data-arch] img",
          { scale: 1.08 },
          { scale: 1, duration: 1.6 },
          "<",
        )
        .fromTo(
          "[data-wellness-side]",
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.95, stagger: 0.14 },
          "-=0.9",
        );

      /* Botanical stroke draw, once */
      rootRef.current
        ?.querySelectorAll<SVGPathElement>("[data-botanical] path")
        .forEach((p, i) => {
          const len = p.getTotalLength();
          gsap.fromTo(
            p,
            { strokeDasharray: len, strokeDashoffset: len },
            {
              strokeDashoffset: 0,
              duration: 2.2,
              delay: i * 0.12,
              ease: "sine.inOut",
              scrollTrigger: {
                trigger: "[data-wellness-intro]",
                start: "top 72%",
              },
            },
          );
        });

      /* Gentle photographic depth */
      gsap.to("[data-arch] img", {
        yPercent: 5,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-wellness-intro]",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });
      gsap.to("[data-wellness-detail]", {
        y: -28,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-wellness-intro]",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });
      gsap.fromTo(
        "[data-rituals-head] .line-mask > span",
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1,
          ease: EASE.soft,
          stagger: 0.12,
          scrollTrigger: { trigger: "[data-rituals-head]", start: "top 78%" },
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  /* Sliding selector underline */
  const moveIndicator = useCallback((index: number, animate = true) => {
    const btn = btnRefs.current[index];
    const wrap = selectorRef.current;
    const ind = indicatorRef.current;
    if (!btn || !wrap || !ind) return;
    const x = btn.offsetLeft;
    const width = btn.offsetWidth;
    const y = btn.offsetTop + btn.offsetHeight - 1;
    if (animate && !reduced) {
      gsap.to(ind, { x, width, y, duration: 0.65, ease: EASE.inOut });
    } else {
      gsap.set(ind, { x, width, y });
    }
  }, [reduced]);

  useEffect(() => {
    moveIndicator(activeRef.current, false);
    const onResize = () => moveIndicator(activeRef.current, false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [moveIndicator]);

  const selectRitual = useCallback(
    (index: number) => {
      if (index === activeRef.current) return;
      const prev = activeRef.current;
      activeRef.current = index;
      setActive(index);
      moveIndicator(index);
      const incoming = layerRefs.current[index];
      const outgoing = layerRefs.current[prev];
      if (!incoming) return;
      const inImg = incoming.querySelector("img");
      layerRefs.current.forEach((layer, i) => {
        if (!layer) return;
        gsap.killTweensOf(layer);
        const img = layer.querySelector("img");
        if (img) gsap.killTweensOf(img);
        if (i !== index && i !== prev) {
          gsap.set(layer, { zIndex: 0, opacity: 0 });
        }
      });
      if (outgoing) gsap.set(outgoing, { zIndex: 1, opacity: 1 });
      if (reduced) {
        gsap.set(incoming, { zIndex: 2, opacity: 1, clipPath: "none" });
        if (outgoing) gsap.set(outgoing, { opacity: 0 });
        return;
      }
      gsap.set(incoming, {
        zIndex: 2,
        opacity: 1,
        clipPath: "circle(0% at 72% 50%)",
      });
      if (inImg) gsap.set(inImg, { scale: 1.06 });
      gsap.to(incoming, {
        clipPath: "circle(145% at 72% 50%)",
        duration: 1.15,
        ease: EASE.inOut,
        onComplete: () => {
          if (outgoing && activeRef.current !== prev)
            gsap.set(outgoing, { opacity: 0, zIndex: 0 });
          gsap.set(incoming, { clipPath: "none" });
        },
      });
      if (inImg) gsap.to(inImg, { scale: 1, duration: 1.3, ease: EASE.soft });
    },
    [moveIndicator, reduced],
  );

  /* Info panel text stagger on ritual change */
  const firstInfo = useRef(true);
  useEffect(() => {
    if (firstInfo.current) {
      firstInfo.current = false;
      return;
    }
    if (reduced || !infoRef.current) return;
    gsap.fromTo(
      infoRef.current.querySelectorAll("[data-info-item]"),
      { opacity: 0, y: 22 },
      { opacity: 1, y: 0, duration: 0.7, ease: EASE.soft, stagger: 0.07 },
    );
  }, [active, reduced]);

  const openEnquiry = (id: string) => {
    setEnquiryRitual(id);
    setDetailsOpen(false);
    setEnquiryOpen(true);
  };

  return (
    <section
      ref={rootRef}
      id="wellness"
      aria-label="The Wellness Sanctuary"
      className="relative overflow-hidden bg-[#f3f0e8] text-ocean"
    >
      {/* Soft hand-over from the dark dining section */}
      <div
        aria-hidden
        className="h-20 bg-gradient-to-b from-evergreen to-[#f3f0e8] sm:h-28"
      />

      {/* ---------- Part A: sanctuary entrance ---------- */}
      <div
        data-wellness-intro
        className="mx-auto grid max-w-[2560px] items-center gap-12 px-[var(--page-pad)] pb-8 pt-6 sm:pt-10 lg:grid-cols-12 lg:gap-8 xl:gap-12"
      >
        <div className="relative lg:col-span-4 lg:pr-6">
          <BotanicalFrond className="pointer-events-none absolute -top-16 left-0 hidden h-44 w-44 text-moss/40 lg:block" />
          <p
            data-wellness-label
            className="label-caps mb-6 flex items-center gap-4 text-gold-deep"
          >
            <span className="h-px w-10 bg-[#b69865]" aria-hidden />
            {wellnessIntro.label}
          </p>
          <h2
            data-wellness-heading
            className="font-display text-[clamp(2.75rem,11vw,3.9rem)] font-light leading-[1.02] lg:text-[clamp(3.4rem,4.6vw,5.6rem)]"
          >
            <span className="line-mask">
              <span>{wellnessIntro.heading}</span>
            </span>
            <span className="line-mask">
              <span className="italic text-moss">
                {wellnessIntro.headingSecond}
              </span>
            </span>
          </h2>
          <p className="mt-8 hidden font-display text-2xl italic text-moss/90 lg:block">
            {wellnessIntro.detail}
          </p>
        </div>

        <div className="relative mx-auto w-[86%] max-w-md lg:col-span-4 lg:w-full lg:max-w-none">
          <div
            aria-hidden
            className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-[999px] border border-[#b69865]/45"
          />
          <div
            data-arch
            className="relative aspect-[3/4.1] overflow-hidden rounded-t-[999px]"
          >
            <Image
              loader={unsplashLoader}
              src={wellnessIntro.image}
              alt={wellnessIntro.imageAlt}
              fill
              sizes="(max-width: 1023px) 86vw, 34vw"
              className="scale-[1.08] object-cover saturate-[0.88] will-change-transform"
              style={{ objectPosition: wellnessIntro.imagePosition }}
            />
          </div>
        </div>

        <div className="lg:col-span-4 lg:pl-6">
          <p
            data-wellness-side
            className="max-w-md text-base leading-[1.85] text-[#3f4c43] sm:text-[1.05rem]"
          >
            {wellnessIntro.description}
          </p>
          <div data-wellness-side className="mt-9 hidden lg:block">
            <div
              data-wellness-detail
              className="relative aspect-[16/10] w-[82%] overflow-hidden will-change-transform"
            >
              <Image
                loader={unsplashLoader}
                src={wellnessIntro.detailImage}
                alt={wellnessIntro.detailAlt}
                fill
                sizes="26vw"
                className="object-cover"
                style={{ objectPosition: wellnessIntro.detailPosition }}
              />
            </div>
            <p className="mt-4 font-display text-lg italic text-moss">
              {wellnessIntro.caption}
            </p>
          </div>
          <a
            data-wellness-side
            href="#wellness-rituals"
            className="group mt-9 inline-flex min-h-12 items-center gap-3 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ocean"
          >
            <span className="link-line">Explore Our Rituals</span>
            <ArrowDown
              className="h-4 w-4 transition-transform duration-500 group-hover:translate-y-1"
              strokeWidth={1.5}
              aria-hidden
            />
          </a>
        </div>
      </div>

      {/* ---------- Part B: breathing moment ---------- */}
      <div className="mt-10 bg-[#e8e2d5]/70">
        <BreathingMoment />
      </div>

      {/* ---------- Part C: discover your ritual ---------- */}
      <div
        id="wellness-rituals"
        className="mx-auto max-w-[2560px] scroll-mt-24 px-[var(--page-pad)] py-20 sm:py-24"
      >
        <div data-rituals-head className="max-w-3xl">
          <p className="label-caps mb-6 flex items-center gap-4 text-gold-deep">
            <span className="h-px w-10 bg-[#b69865]" aria-hidden />
            Our Signature Rituals
          </p>
          <h3 className="font-display text-[clamp(2.5rem,9vw,3.6rem)] font-light leading-[1.04] lg:text-[clamp(3.2rem,4.4vw,5.2rem)]">
            <span className="line-mask">
              <span>How would you</span>
            </span>
            <span className="line-mask">
              <span className="italic text-moss">like to feel?</span>
            </span>
          </h3>
          <p className="mt-5 text-base leading-relaxed text-[#4c5a50]">
            Choose a moment that feels right for you.
          </p>
        </div>

        <div
          ref={selectorRef}
          role="tablist"
          aria-label="Choose how you would like to feel"
          className="relative mt-12 grid grid-cols-2 border-b border-[#d7d5c9] lg:flex lg:gap-4"
        >
          {wellnessRituals.map((r, i) => (
            <button
              key={r.id}
              ref={(el) => {
                btnRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active === i}
              onClick={() => selectRitual(i)}
              className={cx(
                "flex min-h-14 cursor-pointer items-baseline gap-3 px-2 py-4 text-left transition-colors lg:flex-1 lg:justify-center",
                active === i ? "text-ocean" : "text-ocean/75 hover:text-ocean/75",
              )}
            >
              <span
                className={cx(
                  "text-[0.65rem] font-medium tracking-[0.24em]",
                  active === i ? "text-gold-deep" : "text-ocean/75",
                )}
              >
                {r.number}
              </span>
              <span className="font-display text-2xl font-light sm:text-[1.7rem]">
                {r.intention}
              </span>
            </button>
          ))}
          <span
            ref={indicatorRef}
            aria-hidden
            className="absolute left-0 top-0 h-[2px] bg-[#b69865] will-change-transform"
            style={{ width: 0 }}
          />
        </div>

        <div className="relative mt-10 lg:mt-14">
          <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/10] lg:aspect-auto lg:h-[min(78vh,52rem)] lg:w-[78%]">
            {wellnessRituals.map((r, i) => (
              <div
                key={r.id}
                ref={(el) => {
                  layerRefs.current[i] = el;
                }}
                aria-hidden={active !== i}
                className="absolute inset-0 will-change-[clip-path]"
                style={{ zIndex: active === i ? 2 : 0, opacity: active === i ? 1 : 0 }}
              >
                <Image
                  loader={unsplashLoader}
                  src={r.image}
                  alt={active === i ? r.imageAlt : ""}
                  fill
                  sizes="(max-width: 1023px) 100vw, 78vw"
                  loading={i === 0 ? undefined : "lazy"}
                  className="object-cover will-change-transform"
                  style={{ objectPosition: r.imagePosition }}
                />
              </div>
            ))}
          </div>

          <div
            ref={infoRef}
            className="relative z-10 mx-4 -mt-8 border border-[#d7d5c9] bg-pearl p-7 shadow-[0_24px_60px_-32px_rgba(16,44,44,0.35)] sm:mx-8 sm:p-9 lg:absolute lg:right-0 lg:top-1/2 lg:mx-0 lg:mt-0 lg:w-[37%] lg:-translate-y-1/2 lg:p-11"
          >
            <BotanicalFrond className="pointer-events-none absolute right-5 top-5 h-20 w-20 text-moss/25" />
            <p data-info-item className="text-[0.68rem] font-medium tracking-[0.28em] text-gold-deep">
              {ritual.number} / 04 · {ritual.category.toUpperCase()}
            </p>
            <h4
              data-info-item
              className="mt-4 font-display text-4xl font-light leading-tight sm:text-5xl"
            >
              {ritual.name}
            </h4>
            <p data-info-item className="mt-4 leading-[1.8] text-[#3f4c43]">
              {ritual.description}
            </p>
            <dl
              data-info-item
              className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-[#d7d5c9] pt-5 text-sm"
            >
              <div>
                <dt className="label-caps !text-[0.6rem] text-ocean/75">Duration</dt>
                <dd className="mt-1 font-medium">{ritual.duration}</dd>
              </div>
              <div>
                <dt className="label-caps !text-[0.6rem] text-ocean/75">Setting</dt>
                <dd className="mt-1 font-medium">{ritual.setting}</dd>
              </div>
            </dl>
            <div data-info-item className="mt-8 flex flex-col gap-4">
              <button
                type="button"
                onClick={() => openEnquiry(ritual.id)}
                className="btn-fill flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 bg-ocean text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ivory transition-colors hover:text-ocean"
              >
                Enquire About This Ritual
                <ArrowRight className="btn-arrow h-4 w-4" strokeWidth={1.5} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setDetailsOpen(true)}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-3 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ocean"
              >
                <span className="link-line">Discover the Ritual</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>

      <RitualDetails
        ritual={ritual}
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        onEnquire={openEnquiry}
      />
      <WellnessEnquiry
        open={enquiryOpen}
        initialRitualId={enquiryRitual}
        onClose={() => setEnquiryOpen(false)}
      />
    </section>
  );
}
