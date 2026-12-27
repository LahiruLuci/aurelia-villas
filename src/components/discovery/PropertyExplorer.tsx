"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { propertyHotspots, propertyPhoto } from "@/data/propertyDiscovery";
import { unsplashLoader } from "@/lib/imageLoader";
import { gsap, registerGsap, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { PropertyHotspot } from "./PropertyHotspot";
import { PropertyFeaturePanel } from "./PropertyFeaturePanel";
import { cx } from "@/lib/utils";

export function PropertyExplorer({
  onExploreVillas,
}: {
  onExploreVillas: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<string, HTMLButtonElement>());
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = propertyHotspots.find((h) => h.id === activeId);
  const reduced = useReducedMotion();

  const close = useCallback(
    (restore = true) => {
      if (restore && activeId)
        markers.current.get(activeId)?.focus({ preventScroll: true });
      setActiveId(null);
    },
    [activeId],
  );
  const select = (id: string) =>
    setActiveId((current) => (current === id ? null : id));
  const step = (delta: number) =>
    setActiveId((current) => {
      const i = propertyHotspots.findIndex((h) => h.id === current);
      return propertyHotspots[
        (i + delta + propertyHotspots.length) % propertyHotspots.length
      ].id;
    });

  useEffect(() => {
    if (!activeId) return;
    const root = rootRef.current;
    const visible = Array.from(
      root?.querySelectorAll<HTMLButtonElement>("[data-panel-close]") ?? [],
    ).find((b) => b.offsetWidth);
    visible?.focus({ preventScroll: true });
    const dialog = visible?.closest('[role="dialog"]');
    if (dialog) {
      const rect = dialog.getBoundingClientRect();
      if (rect.bottom > window.innerHeight || rect.top < 76)
        dialog.scrollIntoView({
          block: "nearest",
          behavior: reduced ? "instant" : "smooth",
        });
    }
    function outside(e: PointerEvent) {
      if (!root?.contains(e.target as Node)) close(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [activeId, close, reduced]);

  useGSAP(
    () => {
      registerGsap();
      const frame = frameRef.current;
      if (!frame || reduced) return;
      const mm = gsap.matchMedia();
      function expand(inset: number) {
        gsap.fromTo(
          frame,
          { clipPath: "inset(0 " + inset + "%)" },
          {
            clipPath: "inset(0 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top 95%",
              end: "top 43%",
              scrub: 0.6,
            },
          },
        );
      }
      mm.add("(min-width: 768px)", () => expand(8));
      mm.add("(max-width: 767px)", () => expand(4));
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [reduced], revertOnUpdate: true },
  );

  const panel = (variant: "desktop" | "mobile") =>
    active && (
      <PropertyFeaturePanel
        key={variant + active.id}
        variant={variant}
        hotspot={active}
        onClose={() => close()}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        onAction={onExploreVillas}
      />
    );
  return (
    <div
      ref={rootRef}
      id="property-explorer"
      className="scroll-mt-20"
      onKeyDown={(e) => {
        if (!active) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <p className="mx-auto mb-4 max-w-[1560px] px-[var(--page-pad)] text-[0.8rem] font-medium tracking-[0.14em] text-ocean/80 uppercase">
        Select a <span aria-hidden="true">+</span> to explore the property
      </p>
      <div
        ref={frameRef}
        onClick={() => close(false)}
        className="relative aspect-[4/5] w-full overflow-hidden bg-evergreen md:aspect-[16/9]"
      >
        {/* Keep image and markers on one 3:2 canvas. Only the outer crop changes.
          Portrait shows source x 21–74.33%. Landscape shows y 6.56–90.94%. */}
        <div className="absolute top-0 left-[-39.375%] aspect-[3/2] h-full md:top-[-7.7778%] md:left-0 md:h-auto md:w-full">
          <Image
            loader={unsplashLoader}
            src={propertyPhoto.src}
            alt={propertyPhoto.alt}
            fill
            sizes="(max-width:767px) 188vw, 100vw"
            loading="lazy"
            draggable={false}
            className="select-none object-cover"
          />
          {propertyHotspots.map((h, i) => (
            <PropertyHotspot
              key={h.id}
              hotspot={h}
              index={i}
              active={activeId === h.id}
              onSelect={select}
              buttonRef={(el) => {
                if (el) markers.current.set(h.id, el);
                else markers.current.delete(h.id);
              }}
            />
          ))}
        </div>
        {panel("desktop")}
      </div>
      <nav
        aria-label="Explore property features"
        className="mx-auto flex max-w-[1560px] justify-center gap-1 border-b border-divider px-2 sm:gap-8 lg:hidden"
      >
        {propertyHotspots.map((h) => (
          <button
            key={h.id}
            type="button"
            aria-expanded={h.id === activeId}
            className={cx(
              "min-h-12 border-b-2 px-2 text-sm font-medium text-ocean",
              activeId === h.id ? "border-ocean" : "border-transparent",
            )}
            onClick={() => select(h.id)}
          >
            {h.shortTitle}
          </button>
        ))}
      </nav>
      {panel("mobile")}
    </div>
  );
}
