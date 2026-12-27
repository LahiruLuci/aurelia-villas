"use client";

import { useRef } from "react";
import { gsap, registerGsap, useGSAP, EASE } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DiscoveryIntro } from "@/components/discovery/DiscoveryIntro";
import { PropertyExplorer } from "@/components/discovery/PropertyExplorer";
import { DiscoveryClosing } from "@/components/discovery/DiscoveryClosing";

/**
 * Phase 02 — THE AURELIA EXPERIENCE.
 * Editorial introduction, scroll-controlled expanding property
 * photograph with interactive hotspots, and a quiet closing action.
 * Replaces the phase-1 placeholder band; keeps the #discover anchor
 * used by the hero scroll indicator.
 */
export function DiscoverySection({
  onExploreVillas,
}: {
  onExploreVillas: () => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  /* Entrance choreography. Initial states are set by GSAP only, so the
     content remains visible if JavaScript or animation fails. */
  useGSAP(
    () => {
      registerGsap();
      if (reducedMotion) return;

      const tl = gsap.timeline({
        defaults: { ease: EASE.expo },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 86%",
          once: true,
        },
      });
      tl.from("[data-discovery='rule']", {
        scaleX: 0,
        duration: 0.9,
        ease: EASE.out,
      })
        .from(
          "[data-discovery='label']",
          { autoAlpha: 0, x: -14, duration: 0.8 },
          0.1,
        )
        .from(
          "[data-discovery='line']",
          { yPercent: 115, duration: 0.85, stagger: 0.09 },
          0.15,
        )
        .from(
          "[data-discovery='copy']",
          { autoAlpha: 0, y: 28, duration: 0.9 },
          0.27,
        )
        .from(
          "[data-discovery='action']",
          { autoAlpha: 0, y: 20, duration: 0.8 },
          0.38,
        );

      /* Botanical frond stroke-draw */
      const paths =
        sectionRef.current?.querySelectorAll<SVGPathElement>(".botanical-path");
      paths?.forEach((path) => {
        const length = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            duration: 2.2,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 86%",
              once: true,
            },
          },
        );
      });

      gsap.from("[data-discovery='closing']", {
        autoAlpha: 0,
        y: 30,
        duration: 1,
        ease: EASE.out,
        scrollTrigger: {
          trigger: "[data-discovery='closing']",
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <section id="discover" ref={sectionRef} className="bg-ivory">
      <DiscoveryIntro />
      <div className="mt-[clamp(3.5rem,7vw,6.5rem)]">
        <PropertyExplorer onExploreVillas={onExploreVillas} />
      </div>
      <DiscoveryClosing onExploreVillas={onExploreVillas} />
    </section>
  );
}
