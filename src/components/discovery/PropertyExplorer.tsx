"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  discoveryContent,
  propertyHotspots,
  propertyPhoto,
} from "@/data/propertyDiscovery";
import { unsplashLoader } from "@/lib/imageLoader";
import { gsap, registerGsap, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { PropertyHotspot } from "@/components/discovery/PropertyHotspot";
import { PropertyFeaturePanel } from "@/components/discovery/PropertyFeaturePanel";
import { cx } from "@/lib/utils";

/**
 * Scroll-controlled expanding property photograph with interactive
 * hotspots. The frame is full-width from the start and revealed with
 * an animated clip-path inset (compositor-friendly, no layout shift);
 * the photograph settles from a gentle internal zoom as it expands.
 * Hotspots fade in near full expansion. Reduced motion shows the
 * complete photograph immediately with all exploration available.
 */
export function PropertyExplorer({
  onExploreVillas,
}: {
  onExploreVillas: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const markerRefs = useRef(new Map<string, HTMLButtonElement>());
  const reducedMotion = useReducedMotion();

  const activeIndex = propertyHotspots.findIndex((h) => h.id === activeId);
  const active = activeIndex >= 0 ? propertyHotspots[activeIndex] : null;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const close = useCallback((restoreFocus = true) => {
    setActiveId((current) => {
      if (current && restoreFocus) {
        const key = `${window.innerWidth < 768 ? "m" : "d"}-${current}`;
        markerRefs.current.get(key)?.focus({ preventScroll: true });
      }
      return null;
    });
  }, []);

  const select = useCallback(
    (id: string) => {
      setHasInteracted(true);
      setActiveId((current) => (current === id ? null : id));
    },
    [],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      setHasInteracted(true);
      setActiveId((current) => {
        const i = propertyHotspots.findIndex((h) => h.id === current);
        const next =
          i < 0
            ? 0
            : (i + dir + propertyHotspots.length) % propertyHotspots.length;
        return propertyHotspots[next].id;
      });
    },
    [],
  );

  /* Escape + outside click close; focus moves to the panel close button. */
  useEffect(() => {
    if (!activeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    const closeBtn = rootRef.current?.querySelector<HTMLElement>(
      "[data-panel-close]",
    );
    closeBtn?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [activeId, close, step]);

  /* Scroll-controlled expansion (desktop + mobile via matchMedia). */
  useGSAP(
    () => {
      registerGsap();
      if (reducedMotion || !frameRef.current) return;
      const mm = gsap.matchMedia();
      const build = (inset: string, start: string, end: string) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: frameRef.current,
            start,
            end,
            scrub: 0.85,
          },
        });
        tl.fromTo(
          frameRef.current,
          { clipPath: `inset(0 ${inset} 0 ${inset} round 4px)` },
          { clipPath: "inset(0 0% 0 0% round 0px)", ease: "none" },
          0,
        )
          .fromTo(
            "[data-property-img]",
            { scale: 1.1 },
            { scale: 1.01, ease: "none" },
            0,
          )
          .fromTo(
            "[data-hotspot-layer]",
            { autoAlpha: 0, y: 10 },
            { autoAlpha: 1, y: 0, ease: "none", duration: 0.3 },
            0.68,
          )
          .fromTo(
            "[data-explorer-hint]",
            { autoAlpha: 0 },
            { autoAlpha: 1, ease: "none", duration: 0.25 },
            0.72,
          );
        return tl;
      };
      mm.add("(min-width: 768px)", () => build("7%", "top 88%", "top 22%"));
      mm.add("(max-width: 767px)", () => build("5%", "top 92%", "top 38%"));
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  const zoomOrigin = active
    ? (() => {
        const pos =
          (isMobile ? active.mobilePosition : active.desktopPosition) ??
          active.desktopPosition;
        return `${pos.x}% ${pos.y}%`;
      })()
    : "50% 50%";

  const renderMarkers = (variant: "mobile" | "desktop") => (
    <div
      data-hotspot-layer
      className={
        variant === "mobile"
          ? "absolute inset-0 md:hidden"
          : "absolute inset-0 hidden md:block"
      }
    >
      {propertyHotspots.map((hotspot, i) => {
        const position =
          variant === "mobile" ? hotspot.mobilePosition : hotspot.desktopPosition;
        if (!position) return null;
        return (
          <PropertyHotspot
            key={`${variant}-${hotspot.id}`}
            hotspot={hotspot}
            index={i}
            active={activeId === hotspot.id}
            dimmed={activeId !== null}
            position={position}
            onSelect={select}
            buttonRef={(el) => {
              const key = `${variant === "mobile" ? "m" : "d"}-${hotspot.id}`;
              if (el) markerRefs.current.set(key, el);
              else markerRefs.current.delete(key);
            }}
          />
        );
      })}
    </div>
  );

  return (
    <div ref={rootRef} id="property-explorer" className="scroll-mt-20">
      <div
        ref={frameRef}
        onClick={() => activeId && close(false)}
        className="relative aspect-[4/5] w-full overflow-hidden bg-evergreen sm:aspect-[4/3] md:aspect-[16/9]"
      >
        {/* Selection zoom wraps photo + markers so markers stay attached. */}
        <div
          className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.65,0,0.25,1)]"
          style={{
            transform: active && !reducedMotion ? "scale(1.055)" : "scale(1)",
            transformOrigin: zoomOrigin,
          }}
        >
          <Image
            data-property-img
            loader={unsplashLoader}
            src={propertyPhoto.src}
            alt={propertyPhoto.alt}
            fill
            sizes="100vw"
            loading="lazy"
            draggable={false}
            className="hero-img select-none object-cover [object-position:6%_center] md:[object-position:center_42%]"
          />
          {/* Soft localized shading so markers/panel read over the photo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-overlay/35 via-transparent to-overlay/10"
          />
          {renderMarkers("mobile")}
          {renderMarkers("desktop")}
        </div>

        {/* Mobile hint */}
        {!hasInteracted && (
          <p
            data-explorer-hint
            className="label-caps pointer-events-none absolute bottom-5 left-5 z-20 text-ivory md:hidden"
            style={{ textShadow: "0 1px 12px rgba(8,26,25,0.7)" }}
          >
            {discoveryContent.mobileHint}
          </p>
        )}

        {active && (
          <>
            <PropertyFeaturePanel
              key={`desktop-${active.id}`}
              hotspot={active}
              variant="desktop"
              onClose={() => close()}
              onPrev={() => step(-1)}
              onNext={() => step(1)}
              onAction={onExploreVillas}
            />
            <PropertyFeaturePanel
              key={`mobile-${active.id}`}
              hotspot={active}
              variant="mobile"
              onClose={() => close()}
              onPrev={() => step(-1)}
              onNext={() => step(1)}
              onAction={onExploreVillas}
            />
          </>
        )}
      </div>

      {/* Caption (desktop) / feature selector (mobile + tablet) */}
      <div className="mx-auto max-w-[1560px] px-[var(--page-pad)]">
        <div className="hidden items-center justify-between border-b border-divider py-5 lg:flex">
          <p className="label-caps text-body-green">
            The Property — Southern Coast
          </p>
          <p className="text-[0.72rem] uppercase tracking-[0.22em] text-body-green/80">
            Select a marker to explore
          </p>
        </div>

        <nav
          aria-label="Explore property features"
          className="selector-scroll -mx-[var(--page-pad)] flex gap-6 overflow-x-auto sm:gap-8 px-[var(--page-pad)] py-5 lg:hidden"
        >
          {propertyHotspots.map((hotspot) => {
            const isActive = activeId === hotspot.id;
            return (
              <button
                key={hotspot.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => select(hotspot.id)}
                className={cx(
                  "relative shrink-0 pb-2 text-[0.72rem] font-medium uppercase tracking-[0.14em] sm:text-[0.78rem] sm:tracking-[0.18em] transition-colors",
                  isActive ? "text-ocean" : "text-body-green/75",
                )}
              >
                <span className="mr-2 text-gold-deep">{hotspot.number}</span>
                {hotspot.shortTitle}
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute inset-x-0 bottom-0 h-px origin-left bg-gold-deep transition-transform duration-500",
                    isActive ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
