"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowRight, X } from "lucide-react";
import { villas } from "@/data/villas";
import { cx } from "@/lib/utils";
import { unsplashLoader } from "@/lib/imageLoader";

export function VillaPreviewPanel({
  open,
  onClose,
  onReserve,
}: {
  open: boolean;
  onClose: () => void;
  onReserve: (villaId: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 500);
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
      className={cx("fixed inset-0 z-[60]", !open && "pointer-events-none")}
    >
      <button
        type="button"
        aria-label="Close villa preview"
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
        aria-labelledby="villas-title"
        className={cx(
          "panel-slide absolute inset-x-0 bottom-0 max-h-[94dvh] overflow-y-auto bg-evergreen text-ivory shadow-2xl",
          "sm:inset-x-auto sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:w-[min(38rem,94vw)]",
          open
            ? "translate-y-0 sm:translate-x-0"
            : "translate-y-full sm:translate-x-full sm:translate-y-0",
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-start justify-between px-6 pb-2 pt-7 sm:px-9 sm:pt-9">
          <div>
            <p className="label-caps mb-3 flex items-center gap-3 text-gold-light">
              <span className="h-px w-8 bg-gold" aria-hidden />
              Private Ocean Villas
            </p>
            <h2 id="villas-title" className="font-display text-4xl font-light leading-tight">
              Our <span className="italic">Villas</span>
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-ivory/70 transition-colors hover:text-ivory"
          >
            <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
          </button>
        </div>

        <div className="space-y-10 px-6 pb-10 pt-4 sm:px-9">
          {villas.map((villa) => (
            <article key={villa.id} className="group">
              <div className="relative aspect-[3/2] overflow-hidden">
                <Image
                  loader={unsplashLoader}
                  src={villa.image}
                  alt={villa.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, 36rem"
                  className="hero-img object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-evergreen/45 to-transparent" />
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 pt-5">
                <div className="max-w-sm">
                  <h3 className="font-display text-3xl font-light">{villa.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ivory/75">{villa.line}</p>
                  <p className="label-caps mt-3 !text-[0.6rem] text-gold-light/90">
                    {villa.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onReserve(villa.id)}
                  className="btn-fill inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[2px] border border-ivory/60 px-5 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ivory transition-colors duration-500 hover:text-ocean focus-visible:text-ocean"
                >
                  Reserve
                  <ArrowRight className="btn-arrow h-3.5 w-3.5" strokeWidth={1.25} aria-hidden />
                </button>
              </div>
            </article>
          ))}
          <p className="border-t border-ivory/15 pt-5 text-xs leading-relaxed text-ivory/55">
            Demonstration collection — villa details are illustrative and will be
            replaced with a real property&apos;s residences before launch.
          </p>
        </div>
      </div>
    </div>
  );
}
