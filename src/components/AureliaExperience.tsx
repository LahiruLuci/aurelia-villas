"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NavAction } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { FullscreenMenu } from "@/components/layout/FullscreenMenu";
import { HeroSection } from "@/components/hero/HeroSection";
import { ReservationPanel } from "@/components/booking/ReservationPanel";
import { VillaPreviewPanel } from "@/components/villas/VillaPreviewPanel";
import { BrandMark } from "@/components/ui/BrandLogo";
import { PremiumButton } from "@/components/ui/PremiumButton";

export function AureliaExperience() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [villasOpen, setVillasOpen] = useState(false);
  const [selectedVilla, setSelectedVilla] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);

  const anyOverlay = menuOpen || reservationOpen || villasOpen;

  /* Scrolled navigation state */
  useEffect(() => {
    const onScroll = () =>
      setScrolled(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Scroll lock + focus return for overlays */
  useEffect(() => {
    if (anyOverlay) {
      lastFocus.current = document.activeElement as HTMLElement | null;
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      lastFocus.current?.focus?.();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [anyOverlay]);

  const openReservation = useCallback((villaId = "") => {
    setSelectedVilla(villaId);
    setMenuOpen(false);
    setVillasOpen(false);
    setReservationOpen(true);
  }, []);

  const onNavAction = useCallback(
    (action: NavAction) => {
      if (action === "home") {
        setMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (action === "villas") {
        setMenuOpen(false);
        setVillasOpen(true);
      } else if (action === "reserve") {
        openReservation();
      }
    },
    [openReservation],
  );

  return (
    <>
      <Navbar
        scrolled={scrolled}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        onReserve={() => openReservation()}
        onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      />
      <FullscreenMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onAction={onNavAction}
      />

      <main>
        <HeroSection
          overlaysOpen={anyOverlay}
          onExplore={() => setVillasOpen(true)}
        />

        {/* Quiet closing band — phase 1 only. Gives the scroll cue,
            scrolled navigation and ScrollTrigger a destination while
            the remaining homepage sections are built later. */}
        <section
          id="discover"
          className="bg-ivory px-[var(--page-pad)] py-24 text-ocean sm:py-32"
        >
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <BrandMark className="mb-8 h-5 w-10 text-gold" />
            <p className="label-caps mb-6 text-gold">{siteConfig.location}</p>
            <h2 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-light leading-[1.05]">
              Privacy, held gently
              <br />
              <span className="italic">by the ocean.</span>
            </h2>
            <p className="mt-7 max-w-xl text-[1rem] leading-[1.8] text-ocean/75">
              A private collection of oceanfront villas on Sri Lanka&apos;s
              southern coast — infinity pools, coconut palms and the warmth of
              Sri Lankan hospitality, at an unhurried pace.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <PremiumButton variant="dark" onClick={() => setVillasOpen(true)}>
                Explore Our Villas
              </PremiumButton>
              <PremiumButton variant="dark" onClick={() => openReservation()}>
                Reserve a Stay
              </PremiumButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ocean/10 bg-ivory px-[var(--page-pad)] py-10 text-ocean">
        <div className="mx-auto flex max-w-[2560px] flex-wrap items-center justify-between gap-4">
          <p className="font-display text-lg uppercase tracking-[0.35em]">
            {siteConfig.name}
            <span className="ml-3 align-middle text-[0.55rem] tracking-[0.3em] text-ocean/60">
              {siteConfig.subtitle}
            </span>
          </p>
          <p className="text-xs leading-relaxed text-ocean/60">
            {siteConfig.demoNote}
          </p>
        </div>
      </footer>

      <VillaPreviewPanel
        open={villasOpen}
        onClose={() => setVillasOpen(false)}
        onReserve={(id) => openReservation(id)}
      />
      <ReservationPanel
        open={reservationOpen}
        initialVillaId={selectedVilla}
        onClose={() => setReservationOpen(false)}
      />
    </>
  );
}
