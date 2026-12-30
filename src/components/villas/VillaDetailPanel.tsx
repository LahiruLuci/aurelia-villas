"use client";
import { siteConfig, sections } from "@/config/site";

import { useEffect, useRef } from "react";
import { OverlayImage } from "@/components/ui/OverlayImage";
import { ArrowRight, Images, X } from "lucide-react";
import type { Villa } from "@/types/villa";
import { unsplashLoader } from "@/lib/imageLoader";
import { cx } from "@/lib/utils";
import { AmenityIcon } from "@/components/villas/amenityIcons";

/**
 * Premium detail drawer for one specific villa (Discover the Villa).
 * Gallery and reservation are opened by the parent so overlay stacking
 * and scroll locking stay in one place.
 */
export function VillaDetailPanel({
  villa,
  open,
  onClose,
  onOpenGallery,
  onReserve,
}: {
  villa: Villa;
  open: boolean;
  onClose: () => void;
  onOpenGallery: () => void;
  onReserve: (villaId: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(
      () => closeRef.current?.focus({ preventScroll: true }),
      450,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const els = panelRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), a[href]",
        );
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cx("fixed inset-0 z-[70]", !open && "pointer-events-none")}
    >
      <button
        type="button"
        aria-label={`Close ${villa.name} details`}
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={cx(
          "backdrop-fade absolute inset-0 cursor-pointer bg-overlay/60 backdrop-blur-[2px]",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="villa-detail-title"
        className={cx(
          "panel-slide absolute inset-x-0 bottom-0 max-h-[94dvh] overflow-y-auto bg-ivory text-ocean shadow-2xl",
          "sm:inset-x-auto sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:w-[min(36rem,94vw)]",
          open
            ? "translate-y-0 sm:translate-x-0"
            : "translate-y-full sm:translate-x-full sm:translate-y-0",
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <OverlayImage open={open}
            loader={unsplashLoader}
            src={villa.coverImage}
            alt={villa.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, 36rem"
            className="hero-img object-cover"
            style={{ objectPosition: villa.imagePosition }}
          />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-evergreen/55 text-ivory backdrop-blur-sm transition-colors hover:bg-evergreen/80"
          >
            <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
          </button>
          <button
            type="button"
            onClick={onOpenGallery}
            className="absolute bottom-4 left-4 inline-flex min-h-11 cursor-pointer items-center gap-2.5 bg-evergreen/55 px-4 py-2 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ivory backdrop-blur-sm transition-colors hover:bg-evergreen/80"
          >
            <Images className="h-4 w-4" strokeWidth={1.25} aria-hidden />
            View Gallery
          </button>
        </div>

        <div className="px-6 pb-10 pt-7 sm:px-9">
          <p className="label-caps flex items-center gap-3 text-gold-deep">
            <span className="h-px w-8 bg-gold" aria-hidden />
            {villa.category}
          </p>
          <h3
            id="villa-detail-title"
            className="mt-3 font-display text-4xl font-light leading-tight"
          >
            {villa.name}
          </h3>
          <p className="mt-1 font-display text-2xl font-light italic text-moss">
            {villa.headline}
          </p>
          <p className="mt-4 text-[0.95rem] leading-[1.8] text-body-green">
            {villa.description}
          </p>

          <div className="mt-7 border-t border-divider pt-6">
            <p className="label-caps !text-[0.62rem] text-ocean/60">
              Villa details{siteConfig.isDemo && " · demonstration"}
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3.5">
              {villa.amenities.map((a) => (
                <li
                  key={a.label}
                  className="flex items-center gap-3 text-sm text-ocean/85"
                >
                  <AmenityIcon name={a.icon} className="h-5 w-5 shrink-0 text-moss" />
                  {a.label}
                </li>
              ))}
            </ul>
          </div>

          {sections.booking && (
            <button
              type="button"
              onClick={() => onReserve(villa.reservationValue)}
              className="btn-fill btn-fill-dark mt-9 inline-flex min-h-[3.25rem] w-full cursor-pointer items-center justify-center gap-3 rounded-[2px] border border-ocean bg-ocean px-6 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory"
            >
              Check Availability
              <ArrowRight className="btn-arrow h-4 w-4" strokeWidth={1.25} aria-hidden />
            </button>
          )}
          {siteConfig.isDemo && (
            <p className="mt-4 text-xs leading-relaxed text-ocean/55">
              Demonstration villa — details are illustrative and will be replaced
              with a real property&apos;s residences before launch. No live
              availability is shown.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
