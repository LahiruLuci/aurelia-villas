"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Images,
} from "lucide-react";
import { villas } from "@/data/villas";
import { gsap, registerGsap, useGSAP, EASE } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { unsplashLoader } from "@/lib/imageLoader";
import { cx } from "@/lib/utils";
import { AmenityIcon } from "@/components/villas/amenityIcons";
import { VillaGallery } from "@/components/villas/VillaGallery";
import { VillaDetailPanel } from "@/components/villas/VillaDetailPanel";
import { PremiumButton } from "@/components/ui/PremiumButton";

/**
 * Phase 03 — THE VILLA COLLECTION.
 * Interactive editorial showcase: selector index, cinematic layered
 * photograph transitions, villa information, up-next preview, gallery,
 * detail drawer and reservation integration. Data-driven from
 * src/data/villas.ts; adding a villa there extends this section.
 */
export function VillaCollection({
  onReserve,
  onOverlayChange,
}: {
  onReserve: (villaId: string) => void;
  onOverlayChange: (open: boolean) => void;
}) {
  const [active, setActive] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragRef = useRef<HTMLDivElement>(null);
  const prevActive = useRef(0);
  const firstRender = useRef(true);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const galleryReturnFocus = useRef<HTMLElement | null>(null);

  const villa = villas[active];
  const nextVilla = villas[(active + 1) % villas.length];
  const total = villas.length;

  /* Report overlay state so the page can lock scroll / pause the hero. */
  useEffect(() => {
    onOverlayChange(detailsOpen || galleryOpen);
  }, [detailsOpen, galleryOpen, onOverlayChange]);

  const select = useCallback(
    (index: number) => {
      setActive(((index % total) + total) % total);
    },
    [total],
  );

  /* ---- Selector underline ---- */
  const moveUnderline = useCallback(
    (animate: boolean) => {
      const btn = tabRefs.current[active];
      const line = underlineRef.current;
      if (!btn || !line) return;
      const vars = { x: btn.offsetLeft, width: btn.offsetWidth };
      if (animate && !reducedMotion) {
        gsap.to(line, { ...vars, duration: 0.65, ease: EASE.inOut });
      } else {
        gsap.set(line, vars);
      }
    },
    [active, reducedMotion],
  );

  useEffect(() => {
    moveUnderline(!firstRender.current);
    const onResize = () => moveUnderline(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [moveUnderline]);

  /* ---- Cinematic villa transition ---- */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      prevActive.current = active;
      return;
    }
    const from = prevActive.current;
    const direction = active > from || (from === total - 1 && active === 0) ? 1 : -1;
    prevActive.current = active;
    registerGsap();
    timeline.current?.kill();

    const layers = layerRefs.current;
    layers.forEach((layer, i) => {
      if (!layer) return;
      gsap.set(layer, {
        opacity: i === from || i === active ? 1 : 0,
        zIndex: i === active ? 3 : i === from ? 2 : 1,
        clipPath: "inset(0% 0% 0% 0%)",
        scale: 1,
      });
    });

    if (reducedMotion || from === active) {
      layers.forEach((layer, i) => {
        if (layer) gsap.set(layer, { opacity: i === active ? 1 : 0 });
      });
      return;
    }

    const incoming = layers[active];
    const outgoing = layers[from];
    const clipFrom =
      direction === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
    const tl = gsap.timeline({
      onComplete: () => {
        if (outgoing) gsap.set(outgoing, { opacity: 0, scale: 1 });
        if (incoming)
          gsap.set(incoming, { clipPath: "inset(0% 0% 0% 0%)", scale: 1 });
      },
    });
    timeline.current = tl;
    if (outgoing)
      tl.to(outgoing, { scale: 1.035, duration: 1.25, ease: EASE.inOut }, 0);
    if (incoming)
      tl.fromTo(
        incoming,
        { clipPath: clipFrom, scale: 1.07 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          duration: 1.25,
          ease: EASE.inOut,
        },
        0,
      );

    /* Information text reveal, synchronised with the photograph. */
    gsap.fromTo(
      sectionRef.current?.querySelectorAll("[data-villa-info]") ?? [],
      { autoAlpha: 0, y: 26 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.75,
        stagger: 0.07,
        ease: EASE.soft,
        delay: 0.25,
        overwrite: "auto",
      },
    );
  }, [active, reducedMotion, total]);

  /* Preload only the next villa cover, when idle. */
  useEffect(() => {
    const preload = () => {
      const img = new window.Image();
      img.src = unsplashLoader({
        src: nextVilla.coverImage,
        width: 1200,
        quality: 80,
      });
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
    };
    if (w.requestIdleCallback) w.requestIdleCallback(preload);
    else {
      const t = setTimeout(preload, 1200);
      return () => clearTimeout(t);
    }
  }, [nextVilla]);

  /* ---- Entrance choreography + subtle parallax ---- */
  useGSAP(
    () => {
      registerGsap();
      if (reducedMotion) return;
      const tl = gsap.timeline({
        defaults: { ease: EASE.expo },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 93%",
          once: true,
        },
      });
      tl.from("[data-collection='rule']", { scaleX: 0, duration: 0.9 }, 0)
        .from("[data-collection='label']", { autoAlpha: 0, y: 14, duration: 0.8 }, 0.1)
        .from(
          "[data-collection='line']",
          { yPercent: 115, duration: 1, stagger: 0.12 },
          0.18,
        )
        .from("[data-collection='copy']", { autoAlpha: 0, y: 24, duration: 0.65 }, 0.2)
        .from("[data-collection='selector']", { autoAlpha: 0, y: 20, duration: 0.65 }, 0.26)
        .from(
          "[data-collection='photo']",
          { clipPath: "inset(12% 6% 12% 6%)", autoAlpha: 0.72, duration: 0.85, ease: EASE.inOut },
          0.15,
        )
        .from(
          "[data-villa-info]",
          { autoAlpha: 0, y: 14, duration: 0.65, stagger: 0.045 },
          0.25,
        );

      gsap.fromTo(
        "[data-collection='parallax']",
        { yPercent: -2.2 },
        {
          yPercent: 2.2,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-collection='photo']",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  /* ---- Mobile swipe with finger-following ---- */
  const touch = useRef<{ x: number; y: number; horizontal: boolean } | null>(
    null,
  );
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      horizontal: false,
    };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    const t = touch.current;
    if (!t || !dragRef.current) return;
    const dx = e.touches[0].clientX - t.x;
    const dy = e.touches[0].clientY - t.y;
    if (!t.horizontal && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4)
      t.horizontal = true;
    if (t.horizontal) {
      gsap.set(dragRef.current, { x: dx * 0.32 });
    }
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dx = e.changedTouches[0].clientX - t.x;
    if (dragRef.current)
      gsap.to(dragRef.current, { x: 0, duration: 0.55, ease: EASE.soft });
    if (t.horizontal && Math.abs(dx) > 56) select(active + (dx < 0 ? 1 : -1));
  };

  const onTabKeyDown = (e: React.KeyboardEvent) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (active + 1) % total;
    else if (e.key === "ArrowLeft") next = (active - 1 + total) % total;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = total - 1;
    if (next !== null) {
      e.preventDefault();
      select(next);
      tabRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  const openGallery = () => {
    galleryReturnFocus.current = document.activeElement as HTMLElement | null;
    setGalleryOpen(true);
  };
  const closeGallery = () => {
    setGalleryOpen(false);
    if (!detailsOpen) galleryReturnFocus.current?.focus?.({ preventScroll: true });
  };
  const reserve = (id: string) => {
    setGalleryOpen(false);
    setDetailsOpen(false);
    onReserve(id);
  };

  return (
    <section
      id="villas"
      ref={sectionRef}
      aria-labelledby="villa-collection-title"
      className="overflow-x-clip bg-ivory pb-[clamp(5rem,9vw,8.5rem)] pt-[clamp(3rem,5vw,5rem)] text-ocean"
    >
      {/* Introduction — centred, in contrast to the discovery section */}
      <div className="mx-auto max-w-3xl px-[var(--page-pad)] text-center">
        <svg
          viewBox="0 0 64 20"
          className="mx-auto mb-6 h-5 w-16 text-gold-deep"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          aria-hidden
        >
          <path d="M14 16a18 18 0 0 1 36 0" />
          <line x1="2" y1="16" x2="62" y2="16" />
          <line x1="22" y1="19.5" x2="42" y2="19.5" opacity="0.55" />
        </svg>
        <p
          data-collection="label"
          className="label-caps flex items-center justify-center gap-4 text-gold-deep"
        >
          <span data-collection="rule" className="h-px w-10 origin-right bg-gold" aria-hidden />
          The Villa Collection
          <span data-collection="rule" className="h-px w-10 origin-left bg-gold" aria-hidden />
        </p>
        <h2
          id="villa-collection-title"
          className="collection-headline mt-6 font-display"
        >
          <span className="line-mask">
            <span data-collection="line">Find your kind</span>
          </span>
          <span className="line-mask">
            <span data-collection="line" className="italic text-moss">
              of escape.
            </span>
          </span>
        </h2>
        <p
          data-collection="copy"
          className="mx-auto mt-6 max-w-[500px] text-base leading-[1.8] text-body-green sm:text-[1.05rem]"
        >
          Three private retreats, each with its own character. Discover the one
          that feels like yours.
        </p>
      </div>

      {/* Selector — editorial index with sliding underline */}
      <div data-collection="selector" className="mt-[clamp(2.75rem,5vw,4.5rem)] px-[var(--page-pad)]">
        <div
          role="tablist"
          aria-label="Choose a villa"
          onKeyDown={onTabKeyDown}
          className="relative mx-auto flex max-w-5xl items-end justify-center gap-[clamp(1.25rem,4vw,3.5rem)] border-b border-divider"
        >
          {villas.map((v, i) => (
            <button
              key={v.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`villa-tab-${v.slug}`}
              aria-selected={i === active}
              aria-controls="villa-showcase-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => select(i)}
              className={cx(
                "group flex min-h-11 cursor-pointer items-baseline gap-2.5 pb-4 pt-2 text-left transition-colors duration-500 sm:gap-3",
                i === active ? "text-ocean" : "text-ocean/45 hover:text-ocean/75",
              )}
            >
              <span className="text-[0.65rem] font-medium tabular-nums tracking-[0.2em] text-gold-deep">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="whitespace-nowrap font-display text-[1.35rem] font-light leading-none sm:text-[1.65rem] lg:text-[2rem]">
                <span className="sm:hidden">{v.shortName}</span>
                <span className="hidden sm:inline">{v.name}</span>
              </span>
            </button>
          ))}
          <span
            ref={underlineRef}
            aria-hidden
            className="absolute -bottom-px left-0 h-[2px] w-0 bg-gold-deep"
          />
        </div>
      </div>

      {/* Showcase */}
      <div
        id="villa-showcase-panel"
        role="tabpanel"
        aria-labelledby={`villa-tab-${villa.slug}`}
        className="mx-auto mt-[clamp(2.5rem,5vw,4.5rem)] grid max-w-[2560px] items-start gap-[clamp(2rem,4.5vw,5rem)] px-[var(--page-pad)] md:grid-cols-[52fr_48fr] min-[1100px]:grid-cols-[62fr_38fr]"
      >
        {/* Photograph */}
        <div
          data-collection="photo"
          className="group relative aspect-[4/5] touch-pan-y overflow-hidden bg-sand min-[640px]:aspect-[4/3] min-[1100px]:aspect-[5/4]"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div ref={dragRef} className="absolute inset-0 will-change-transform">
            <div
              data-collection="parallax"
              className="absolute -inset-y-[4%] inset-x-0 will-change-transform"
            >
              {villas.map((v, i) => (
                <div
                  key={v.id}
                  ref={(el) => {
                    layerRefs.current[i] = el;
                  }}
                  aria-hidden={i !== active}
                  className="absolute inset-0 will-change-transform"
                  style={{
                    opacity: i === 0 ? 1 : 0,
                    zIndex: i === 0 ? 3 : 1,
                  }}
                >
                  <picture>
                    <source
                      media="(max-width: 767px)"
                      srcSet={[640, 900, 1080]
                        .map(
                          (w) =>
                            `${unsplashLoader({ src: v.mobileCoverImage, width: w, quality: 80 })} ${w}w`,
                        )
                        .join(", ")}
                      sizes="100vw"
                    />
                    <img
                      src={unsplashLoader({
                        src: v.coverImage,
                        width: 1400,
                        quality: 80,
                      })}
                      srcSet={[800, 1200, 1600, 1920]
                        .map(
                          (w) =>
                            `${unsplashLoader({ src: v.coverImage, width: w, quality: 80 })} ${w}w`,
                        )
                        .join(", ")}
                      sizes="(max-width: 767px) 100vw, 62vw"
                      alt={i === active ? v.imageAlt : ""}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="villa-cover-img hero-img h-full w-full select-none object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
                      style={
                        {
                          "--pos": v.imagePosition,
                          "--pos-m": v.mobileImagePosition,
                        } as React.CSSProperties
                      }
                    />
                  </picture>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={openGallery}
            aria-label={`View ${villa.name} gallery, ${villa.gallery.length} photographs`}
            className="absolute bottom-4 left-4 z-10 inline-flex min-h-11 cursor-pointer items-center gap-2.5 bg-evergreen/55 px-4 py-2 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ivory backdrop-blur-sm transition-colors hover:bg-evergreen/80 sm:bottom-6 sm:left-6"
          >
            <Images className="h-4 w-4" strokeWidth={1.25} aria-hidden />
            View Gallery
            <span className="tabular-nums text-ivory/70">
              {String(villa.gallery.length).padStart(2, "0")}
            </span>
          </button>

          {/* Up next preview — signature detail, large screens only */}
          <button
            type="button"
            onClick={() => select(active + 1)}
            aria-label={`Up next: ${nextVilla.name}. Show this villa`}
            className="group/next absolute bottom-6 right-6 z-10 hidden cursor-pointer items-end gap-4 bg-ivory/92 p-3 pr-5 text-left shadow-[0_18px_45px_rgba(11,33,31,0.22)] backdrop-blur-sm transition-colors min-[1280px]:flex"
          >
            <span className="relative block aspect-[3/4] w-[4.75rem] overflow-hidden">
              <Image
                loader={unsplashLoader}
                src={nextVilla.mobileCoverImage}
                alt=""
                fill
                sizes="5rem"
                loading="lazy"
                className="object-cover transition-transform duration-700 ease-out group-hover/next:scale-[1.08]"
                style={{ objectPosition: nextVilla.mobileImagePosition }}
              />
            </span>
            <span>
              <span className="label-caps block !text-[0.58rem] text-gold-deep">
                Up Next
              </span>
              <span className="mt-1.5 flex items-center gap-2 font-display text-[1.35rem] font-light leading-none text-ocean transition-colors group-hover/next:text-moss">
                {nextVilla.name}
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-500 group-hover/next:-translate-y-0.5 group-hover/next:translate-x-0.5"
                  strokeWidth={1.25}
                  aria-hidden
                />
              </span>
            </span>
          </button>
        </div>

        {/* Information */}
        <div key={villa.id} className="min-[1100px]:pt-2">
          <div data-villa-info className="flex items-center gap-4">
            <span className="text-sm tabular-nums tracking-[0.2em] text-ocean">
              {String(active + 1).padStart(2, "0")}
            </span>
            <span className="relative h-px w-24 bg-divider" aria-hidden>
              <span
                className="absolute inset-y-0 left-0 bg-gold-deep transition-all duration-700 ease-out"
                style={{ width: `${((active + 1) / total) * 100}%` }}
              />
            </span>
            <span className="text-sm tabular-nums tracking-[0.2em] text-ocean/45">
              {String(total).padStart(2, "0")}
            </span>
          </div>

          <p data-villa-info className="label-caps mt-7 text-gold-deep">
            {villa.category}
          </p>
          <h3
            data-villa-info
            className="mt-3 font-display text-[2.5rem] font-light leading-[1.05] sm:text-5xl min-[1100px]:text-[3.4rem]"
          >
            {villa.name}
          </h3>
          <p
            data-villa-info
            className="mt-2 font-display text-[1.6rem] font-light italic leading-snug text-moss"
          >
            {villa.headline}
          </p>
          <p
            data-villa-info
            className="mt-5 max-w-[30rem] text-[0.95rem] leading-[1.85] text-body-green sm:text-base"
          >
            {villa.description}
          </p>

          <ul
            data-villa-info
            className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-divider pt-7"
          >
            {villa.amenities.slice(0, 4).map((a) => (
              <li
                key={a.label}
                className="flex items-center gap-3 text-sm text-ocean/85"
              >
                <AmenityIcon name={a.icon} className="h-5 w-5 shrink-0 text-moss" />
                {a.label}
              </li>
            ))}
          </ul>

          <div data-villa-info className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <PremiumButton
              type="button"
              variant="solid"
              onClick={() => reserve(villa.reservationValue)}
              className="min-h-[3.25rem] w-full sm:w-auto sm:min-w-[15rem]"
            >
              Check Availability
            </PremiumButton>
            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="link-line inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ocean"
            >
              Discover the Villa
              <ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden />
            </button>
          </div>

          <div data-villa-info className="mt-10 flex items-center gap-3">
            <button
              type="button"
              onClick={() => select(active - 1)}
              aria-label="Previous villa"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ocean/30 text-ocean transition-colors duration-500 hover:bg-ocean hover:text-ivory"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.25} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => select(active + 1)}
              aria-label="Next villa"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ocean/30 text-ocean transition-colors duration-500 hover:bg-ocean hover:text-ivory"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden />
            </button>
            <span className="ml-3 text-xs uppercase tracking-[0.18em] text-ocean/45 md:hidden">
              Swipe to explore
            </span>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Now showing {villa.name}, villa {active + 1} of {total}.
      </p>

      <VillaDetailPanel
        villa={villa}
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        onOpenGallery={openGallery}
        onReserve={reserve}
      />
      <VillaGallery villa={villa} open={galleryOpen} onClose={closeGallery} />
    </section>
  );
}
