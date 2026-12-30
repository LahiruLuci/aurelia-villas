"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { OverlayImage } from "@/components/ui/OverlayImage";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { Villa } from "@/types/villa";
import { unsplashLoader } from "@/lib/imageLoader";
import { cx } from "@/lib/utils";

/**
 * Full-screen photography gallery for one villa. Independent of villa
 * selection: changing a photograph never changes the selected villa.
 * Keyboard arrows / Escape, mobile swipe, focus trap + restore handled
 * by the parent overlay manager for scroll locking.
 */
export function VillaGallery({
  villa,
  open,
  onClose,
}: {
  villa: Villa;
  open: boolean;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [prevOpen, setPrevOpen] = useState(false);
  if (open && !prevOpen) {
    setPrevOpen(true);
    setIndex(0);
  } else if (!open && prevOpen) {
    setPrevOpen(false);
  }
  const closeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const total = villa.gallery.length;

  const step = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i + dir + total) % total),
    [total],
  );

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(
      () => closeRef.current?.focus({ preventScroll: true }),
      60,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab" && rootRef.current) {
        const els = rootRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled])",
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
    document.addEventListener("keydown", onKey, true);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, onClose, step]);

  const current = villa.gallery[index];

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${villa.name} photography gallery`}
      aria-hidden={!open}
      inert={!open}
      className={cx(
        "fixed inset-0 z-[80] bg-evergreen text-ivory transition-opacity duration-500",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      )}
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-[var(--page-pad)] py-5">
        <p className="label-caps text-gold-light">
          {villa.name}
          <span className="ml-4 text-ivory/60">{current.caption}</span>
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="flex h-11 w-11 cursor-pointer items-center justify-center text-ivory/80 transition-colors hover:text-ivory"
        >
          <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
        </button>
      </div>

      <div className="relative mx-auto h-[calc(100dvh-11rem)] w-full max-w-[1500px] px-[var(--page-pad)]">
        {villa.gallery.map((img, i) => (
          <div
            key={img.src}
            aria-hidden={i !== index}
            className={cx(
              "absolute inset-x-[var(--page-pad)] inset-y-0 transition-opacity duration-700",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <OverlayImage open={open}
              loader={unsplashLoader}
              src={img.src}
              alt={i === index ? img.alt : ""}
              fill
              sizes="100vw"
              loading={i === 0 ? "eager" : "lazy"}
              className="object-contain"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between px-[var(--page-pad)] py-5">
        <p className="text-sm tabular-nums tracking-[0.2em] text-ivory/80" aria-live="polite">
          {String(index + 1).padStart(2, "0")}
          <span className="mx-3 inline-block h-px w-10 align-middle bg-gold/70" aria-hidden />
          {String(total).padStart(2, "0")}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous photograph"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ivory/40 transition-colors hover:bg-ivory hover:text-ocean"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.25} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next photograph"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ivory/40 transition-colors hover:bg-ivory hover:text-ocean"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={1.25} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
