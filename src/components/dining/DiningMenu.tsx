"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { diningMenu } from "@/data/dining";
import { cx } from "@/lib/utils";

/**
 * Phase 05 — parchment sample-menu booklet overlay. Categories are
 * interactive; opening from a dining chapter preselects its category.
 * No prices or ordering: this is a printed-menu experience.
 */
export function DiningMenu({
  open,
  categoryId,
  onCategoryChange,
  onClose,
  onEnquire,
}: {
  open: boolean;
  categoryId: string;
  onCategoryChange: (id: string) => void;
  onClose: () => void;
  onEnquire: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const categoryRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active =
    diningMenu.categories.find((c) => c.id === categoryId) ??
    diningMenu.categories[0];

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
          'button:not([disabled]), input, select, textarea, a[href]',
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

  const onCategoryKey = (e: React.KeyboardEvent, index: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + 1) % diningMenu.categories.length;
    else if (e.key === "ArrowLeft")
      next =
        (index - 1 + diningMenu.categories.length) %
        diningMenu.categories.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = diningMenu.categories.length - 1;
    if (next !== null) {
      e.preventDefault();
      onCategoryChange(diningMenu.categories[next].id);
      categoryRefs.current[next]?.focus({ preventScroll: true });
      categoryRefs.current[next]?.scrollIntoView({
        block: "nearest",
        inline: "center",
        behavior: "smooth",
      });
    }
  };

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cx("fixed inset-0 z-[70]", !open && "pointer-events-none")}
    >
      <button
        type="button"
        aria-label="Close dining menu"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={cx(
          "backdrop-fade absolute inset-0 cursor-pointer bg-overlay/70 backdrop-blur-[2px]",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dining-menu-title"
        className={cx(
          "absolute inset-0 overflow-y-auto bg-[#f3eee4] text-ocean shadow-2xl transition-[clip-path,opacity] duration-[850ms] ease-[cubic-bezier(0.76,0,0.24,1)]",
          "sm:inset-x-[4vw] sm:inset-y-[3dvh] lg:inset-x-[12vw]",
          open
            ? "opacity-100 [clip-path:inset(0_0_0%_0)]"
            : "opacity-0 [clip-path:inset(0_0_100%_0)]",
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {/* Sticky booklet header */}
        <div className="sticky top-0 z-10 border-b border-ocean/10 bg-[#f3eee4]/95 px-6 pb-4 pt-6 backdrop-blur-sm sm:px-12 sm:pt-8">
          <div className="flex items-start justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="font-display text-sm uppercase tracking-[0.45em] text-ocean/80">
                {siteConfig.name}
              </p>
              <h3
                id="dining-menu-title"
                className="mt-2 font-display text-3xl font-light uppercase tracking-[0.14em] sm:text-4xl"
              >
                {diningMenu.title}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ocean/65">
                {diningMenu.supporting}
              </p>
              <p className="label-caps mt-3 !text-[0.6rem] text-gold-deep">
                {diningMenu.sampleNote}
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-ocean/70 transition-colors hover:text-ocean"
            >
              <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
            </button>
          </div>
          <span
            aria-hidden
            className={cx(
              "mt-5 block h-px origin-left bg-gold-deep/60 transition-transform delay-200 duration-700",
              open ? "scale-x-100" : "scale-x-0",
            )}
          />
          {/* Categories */}
          <div
            role="tablist"
            aria-label="Menu categories"
            className="selector-scroll -mx-6 mt-4 flex gap-1 overflow-x-auto px-6 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {diningMenu.categories.map((cat, i) => {
              const selected = cat.id === active.id;
              return (
                <button
                  key={cat.id}
                  ref={(el) => {
                    categoryRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => onCategoryChange(cat.id)}
                  onKeyDown={(e) => onCategoryKey(e, i)}
                  className={cx(
                    "relative min-h-11 shrink-0 cursor-pointer px-3 py-2 text-[0.68rem] font-medium uppercase tracking-[0.2em] transition-colors duration-300",
                    selected ? "text-ocean" : "text-ocean/45 hover:text-ocean/80",
                  )}
                >
                  {cat.label}
                  <span
                    aria-hidden
                    className={cx(
                      "absolute inset-x-3 bottom-1 h-px origin-left bg-gold-deep transition-transform duration-500",
                      selected ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Dishes */}
        <div className="px-6 py-8 sm:px-12 sm:py-10" role="tabpanel" aria-label={active.label}>
          <ul key={active.id} className="mx-auto max-w-2xl">
            {active.dishes.map((dish, i) => (
              <li
                key={dish.name}
                className="panel-item border-b border-ocean/10 py-6 first:pt-0 last:border-b-0"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="flex items-baseline justify-between gap-6">
                  <h4 className="font-display text-[1.55rem] font-normal leading-tight sm:text-3xl">
                    {dish.name}
                  </h4>
                  {dish.price && (
                    <span className="shrink-0 text-sm text-gold-deep">
                      {dish.price}
                    </span>
                  )}
                </div>
                <p className="mt-2 max-w-lg text-[15px] leading-[1.75] text-ocean/65">
                  {dish.description}
                </p>
              </li>
            ))}
          </ul>

          <div className="mx-auto mt-10 max-w-2xl border-t border-ocean/10 pt-8 text-center">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-ocean/60">
              {diningMenu.dietaryNote}
            </p>
            <button
              type="button"
              onClick={onEnquire}
              className="btn-fill btn-fill-dark group mt-6 inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-[2px] border border-ocean/60 px-7 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ocean transition-colors duration-500 hover:text-ivory"
            >
              Enquire About Dining
              <ArrowRight className="btn-arrow h-4 w-4" strokeWidth={1.25} aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
