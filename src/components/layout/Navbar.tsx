"use client";
import { siteConfig, sections } from "@/config/site";

import { ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cx } from "@/lib/utils";

export function Navbar({
  scrolled,
  menuOpen,
  onToggleMenu,
  onReserve,
  onHome,
}: {
  scrolled: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onReserve: () => void;
  onHome: () => void;
}) {
  const light = menuOpen || !scrolled;
  return (
    <header
      data-nav
      className={cx(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,color,height] duration-700",
        scrolled && !menuOpen
          ? "bg-ivory/95 text-ocean shadow-[0_1px_0_rgba(16,44,44,0.08)] backdrop-blur-md"
          : "bg-transparent text-ivory",
      )}
      style={{
        paddingTop: "env(safe-area-inset-top)",
      }}
    >
      <div
        className={cx(
          "mx-auto grid w-full max-w-[2560px] grid-cols-[1fr_auto_1fr] items-center px-[var(--page-pad)] transition-[height] duration-700",
          scrolled && !menuOpen ? "h-16 sm:h-[4.5rem]" : "h-[var(--nav-h)]",
        )}
      >
        {/* Left: menu */}
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={onToggleMenu}
            aria-expanded={menuOpen}
            aria-controls="fullscreen-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="group flex min-h-11 min-w-11 cursor-pointer items-center gap-3 pr-2"
          >
            <span className="relative block h-3 w-7" aria-hidden>
              <span
                className={cx(
                  "absolute left-0 top-0 h-px w-full bg-current transition-all duration-500 group-hover:w-3/4",
                  menuOpen && "top-1/2 w-full -translate-y-1/2 rotate-45 group-hover:w-full",
                )}
              />
              <span
                className={cx(
                  "absolute bottom-0 left-0 h-px w-3/4 bg-current transition-all duration-500 group-hover:w-full",
                  menuOpen && "bottom-1/2 w-full translate-y-1/2 -rotate-45",
                )}
              />
            </span>
            <span className="label-caps hidden sm:block">
              {menuOpen ? "Close" : "Menu"}
            </span>
          </button>
        </div>

        {/* Centre: wordmark — mathematically centred by the 1fr/auto/1fr grid */}
        <button
          type="button"
          onClick={onHome}
          aria-label={`${siteConfig.brand} — home`}
          className="cursor-pointer justify-self-center px-2 py-1"
        >
          <BrandLogo compact={scrolled && !menuOpen} />
        </button>

        {/* Right: reserve */}
        <div className="flex items-center justify-end">
          {sections.booking && (
            <button
              type="button"
              onClick={onReserve}
              className={cx(
                "btn-fill group inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[2px] border px-3.5 py-2.5 text-[0.65rem] font-medium uppercase tracking-[0.2em] transition-colors duration-500 sm:px-6 sm:text-[0.72rem]",
                light
                  ? "border-ivory/70 text-ivory hover:text-ocean focus-visible:text-ocean"
                  : "btn-fill-dark border-ocean/60 text-ocean hover:text-ivory focus-visible:text-ivory",
              )}
            >
              <span className="hidden sm:inline">Reserve a Stay</span>
              <span className="sm:hidden">Reserve</span>
              <ArrowUpRight
                className="btn-arrow h-3.5 w-3.5 shrink-0"
                strokeWidth={1.25}
                aria-hidden
              />
            </button>
          )}
        </div>
      </div>
      <div
        aria-hidden
        className={cx(
          "mx-[var(--page-pad)] h-px transition-opacity duration-700",
          scrolled && !menuOpen ? "bg-ocean/10 opacity-0" : "bg-ivory/20 opacity-100",
        )}
      />
    </header>
  );
}
