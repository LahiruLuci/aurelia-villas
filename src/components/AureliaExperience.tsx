"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NavAction } from "@/config/navigation";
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
import { FinalReservationSection } from "@/components/reservation/FinalReservationSection";
import { Footer } from "@/components/footer/Footer";
import type { ReservationInquiry } from "@/types/booking";

export function AureliaExperience() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [villasOpen, setVillasOpen] = useState(false);
  /* Single source of truth for every reservation surface (Phase 10):
     final bar, reservation panel and villa collection preselection. */
  const [inquiry, setInquiry] = useState<ReservationInquiry>({
    checkIn: "",
    checkOut: "",
    adults: 2,
    children: 0,
    villaId: "",
    message: "",
  });
  const [reservationBarOverlay, setReservationBarOverlay] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [collectionOverlay, setCollectionOverlay] = useState(false);
  const [diningOverlay, setDiningOverlay] = useState(false);
  const [wellnessOverlay, setWellnessOverlay] = useState(false);
  const [experiencesOverlay, setExperiencesOverlay] = useState(false);
  const [galleryOverlay, setGalleryOverlay] = useState(false);
  const [locationOverlay, setLocationOverlay] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);

  const anyOverlay =
    menuOpen || reservationOpen || villasOpen || collectionOverlay || diningOverlay || wellnessOverlay || experiencesOverlay || galleryOverlay || locationOverlay || reservationBarOverlay;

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
    if (villaId) setInquiry((current) => ({ ...current, villaId }));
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
      } else if (action === "contact") {
        setMenuOpen(false);
        window.setTimeout(() => {
          document
            .getElementById("contact")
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

        {/* Phase 10 — final reservation invitation. */}
        <FinalReservationSection
          inquiry={inquiry}
          onChange={setInquiry}
          onCheckAvailability={() => openReservation()}
          onOverlayChange={setReservationBarOverlay}
        />
      </main>

      {/* Phase 10 — signature luxury footer (id="contact"). */}
      <Footer onReserve={() => openReservation()} />

      <VillaPreviewPanel
        open={villasOpen}
        onClose={() => setVillasOpen(false)}
        onReserve={(id) => openReservation(id)}
      />
      <ReservationPanel
        open={reservationOpen}
        value={inquiry}
        onChange={setInquiry}
        onClose={() => setReservationOpen(false)}
      />
    </>
  );
}
