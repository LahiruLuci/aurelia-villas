"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NavAction } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { FullscreenMenu } from "@/components/layout/FullscreenMenu";
import { HeroSection } from "@/components/hero/HeroSection";
import { ReservationPanel } from "@/components/booking/ReservationPanel";
import { VillaPreviewPanel } from "@/components/villas/VillaPreviewPanel";
import { DiscoverySection } from "@/components/discovery/DiscoverySection";
import { VillaCollection } from "@/components/villas/VillaCollection";
import { DayExperience } from "@/components/day-experience/DayExperience";
import { DiningSection } from "@/components/dining/DiningSection";
import { WellnessSection } from "@/components/wellness/WellnessSection";
import { ExperiencesSection } from "@/components/experiences/ExperiencesSection";
import { GallerySection } from "@/components/gallery/GallerySection";
import { LocationSection } from "@/components/location/LocationSection";

export function AureliaExperience() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [villasOpen, setVillasOpen] = useState(false);
  const [selectedVilla, setSelectedVilla] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [collectionOverlay, setCollectionOverlay] = useState(false);
  const [diningOverlay, setDiningOverlay] = useState(false);
  const [wellnessOverlay, setWellnessOverlay] = useState(false);
  const [experiencesOverlay, setExperiencesOverlay] = useState(false);
  const [galleryOverlay, setGalleryOverlay] = useState(false);
  const [locationOverlay, setLocationOverlay] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);

  const anyOverlay =
    menuOpen || reservationOpen || villasOpen || collectionOverlay || diningOverlay || wellnessOverlay || experiencesOverlay || galleryOverlay || locationOverlay;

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
      lastFocus.current?.focus?.({ preventScroll: true });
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
      } else if (action === "dining") {
        setMenuOpen(false);
        // Wait for the menu scroll-lock to release before scrolling.
        window.setTimeout(() => {
          document
            .getElementById("dining")
            ?.scrollIntoView({ behavior: "smooth" });
        }, 420);
      } else if (action === "wellness") {
        setMenuOpen(false);
        window.setTimeout(() => {
          document
            .getElementById("wellness")
            ?.scrollIntoView({ behavior: "smooth" });
        }, 420);
      } else if (action === "experiences") {
        setMenuOpen(false);
        window.setTimeout(() => {
          document
            .getElementById("experiences")
            ?.scrollIntoView({ behavior: "smooth" });
        }, 420);
      } else if (action === "gallery") {
        setMenuOpen(false);
        window.setTimeout(() => {
          document
            .getElementById("gallery")
            ?.scrollIntoView({ behavior: "smooth" });
        }, 420);
      } else if (action === "location") {
        setMenuOpen(false);
        window.setTimeout(() => {
          document
            .getElementById("location")
            ?.scrollIntoView({ behavior: "smooth" });
        }, 420);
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

        {/* Phase 02 — THE AURELIA EXPERIENCE discovery section.
            Keeps the #discover anchor for the hero scroll indicator. */}
        <DiscoverySection onExploreVillas={() => setVillasOpen(true)} />

        {/* Phase 03 — THE VILLA COLLECTION interactive showcase. */}
        <VillaCollection
          onReserve={(id) => openReservation(id)}
          onOverlayChange={setCollectionOverlay}
        />

        {/* Phase 04 — A DAY AT AURELIA scroll-controlled day-to-night. */}
        <DayExperience />

        {/* Phase 05 — THE ART OF DINING editorial section. */}
        <DiningSection onOverlayChange={setDiningOverlay} />

        {/* Phase 06 — THE WELLNESS SANCTUARY. */}
        <WellnessSection onOverlayChange={setWellnessOverlay} />

        {/* Phase 07 — BEYOND AURELIA Sri Lanka experiences. */}
        <ExperiencesSection onOverlayChange={setExperiencesOverlay} />

        {/* Phase 08 — THE AURELIA GALLERY floating exhibition. */}
        <GallerySection onOverlayChange={setGalleryOverlay} />

        {/* Phase 09 — THE JOURNEY TO AURELIA location & arrival. */}
        <LocationSection onOverlayChange={setLocationOverlay} />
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
