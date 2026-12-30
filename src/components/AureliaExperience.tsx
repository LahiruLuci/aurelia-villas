"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NavAction } from "@/config/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { FullscreenMenu } from "@/components/layout/FullscreenMenu";
import { HeroSection } from "@/components/hero/HeroSection";
import { ReservationPanel } from "@/components/booking/ReservationPanel";
import { siteConfig, sections } from "@/config/site";
import { explore } from "@/config/navigation";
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
    menuOpen || reservationOpen || collectionOverlay || diningOverlay || wellnessOverlay || experiencesOverlay || galleryOverlay || locationOverlay || reservationBarOverlay;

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
    setReservationOpen(true);
  }, []);

  const closeReservation = useCallback(() => setReservationOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const [destination, setDestination] = useState<NavAction | null>(null);

  // Navigate after the menu releases the page scroll lock.
  useEffect(() => {
    if (!destination || anyOverlay) return;
    const frame = requestAnimationFrame(() => {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant" : "smooth";
      const target = document.getElementById(destination === "home" ? "main-content" : destination);
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior });
      }
      setDestination(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [destination, anyOverlay]);

  const onNavAction = useCallback((action: NavAction) => {
    if (action === "soon") return;
    if (action === "reserve") {
      openReservation();
      return;
    }
    setMenuOpen(false);
    setDestination(action);
  }, [openReservation]);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Navbar
        scrolled={scrolled}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        onReserve={() => openReservation()}
        onHome={() => onNavAction("home")}
      />
      <FullscreenMenu
        open={menuOpen}
        onClose={closeMenu}
        onAction={onNavAction}
      />

      <main id="main-content" tabIndex={-1}>
        <h1 className="sr-only">{siteConfig.heading}</h1>
        <HeroSection
          overlaysOpen={anyOverlay}
          onExplore={() => onNavAction(explore.action)}
        />

        {/* Phase 02 — THE AURELIA EXPERIENCE discovery section.
            Keeps the #discover anchor for the hero scroll indicator. */}
        {sections.discovery && (
          <DiscoverySection onExploreVillas={() => onNavAction(explore.action)} />
        )}

        {/* Phase 03 — THE VILLA COLLECTION interactive showcase. */}
        {sections.villas && (
          <VillaCollection
            onReserve={(id) => openReservation(id)}
            onOverlayChange={setCollectionOverlay}
          />
        )}

        {/* Phase 04 — A DAY AT AURELIA scroll-controlled day-to-night. */}
        {sections.day && (
          <DayExperience />
        )}

        {/* Phase 05 — THE ART OF DINING editorial section. */}
        {sections.dining && (
          <DiningSection onOverlayChange={setDiningOverlay} />
        )}

        {/* Phase 06 — THE WELLNESS SANCTUARY. */}
        {sections.wellness && (
          <WellnessSection onOverlayChange={setWellnessOverlay} />
        )}

        {/* Phase 07 — BEYOND AURELIA Sri Lanka experiences. */}
        {sections.experiences && (
          <ExperiencesSection onOverlayChange={setExperiencesOverlay} />
        )}

        {/* Phase 08 — THE AURELIA GALLERY floating exhibition. */}
        {sections.gallery && (
          <GallerySection onOverlayChange={setGalleryOverlay} />
        )}

        {/* Phase 09 — THE JOURNEY TO AURELIA location & arrival. */}
        {sections.location && (
          <LocationSection onOverlayChange={setLocationOverlay} />
        )}

        {/* Phase 10 — final reservation invitation. */}
        {sections.booking && (
          <FinalReservationSection
            inquiry={inquiry}
            onChange={setInquiry}
            onCheckAvailability={() => openReservation()}
            onOverlayChange={setReservationBarOverlay}
          />
        )}
      </main>

      {/* Phase 10 — signature luxury footer (id="contact"). */}
      <Footer onReserve={() => openReservation()} />

      {sections.booking && (
        <ReservationPanel
          open={reservationOpen}
          value={inquiry}
          onChange={setInquiry}
          onClose={closeReservation}
        />
      )}
    </>
  );
}
