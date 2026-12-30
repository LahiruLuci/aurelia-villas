"use client";

import { useEffect, useRef } from "react";
import { OverlayImage } from "@/components/ui/OverlayImage";
import { ArrowUpRight } from "lucide-react";
import { navigation, type NavAction } from "@/config/navigation";
import { siteConfig, sections } from "@/config/site";
import { menuImage } from "@/data/heroSlides";
import { cx } from "@/lib/utils";
import { unsplashLoader } from "@/lib/imageLoader";

export function FullscreenMenu({
  open,
  onClose,
  onAction,
}: {
  open: boolean;
  onClose: () => void;
  onAction: (action: NavAction) => void;
}) {
  const firstRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.scrollTo(0, 0);
    const t = requestAnimationFrame(() => firstRef.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href]',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      id="fullscreen-menu"
      ref={panelRef}
      data-open={open}
      aria-hidden={!open}
      inert={!open}
      className="curtain fixed inset-0 z-40 overflow-y-auto overscroll-contain scroll-pt-[var(--nav-h)] bg-evergreen text-ivory"
    >
      <div className="mx-auto grid min-h-full w-full max-w-[2560px] grid-cols-1 px-[var(--page-pad)] pb-10 pt-[calc(var(--nav-h)+env(safe-area-inset-top)+1.5rem)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
        <nav aria-label="Primary" className="flex flex-col justify-center">
          <p className="label-caps mb-6 flex items-center gap-4 text-gold-light/90">
            <span className="h-px w-10 bg-gold/70" aria-hidden />
            {siteConfig.location}
          </p>
          <ul className="space-y-1 sm:space-y-2">
            {navigation.map((item, i) => {
              const soon = item.action === "soon";
              return (
                <li
                  key={item.label}
                  className={cx(
                    "transition-all duration-500",
                    open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
                  )}
                  style={{ transitionDelay: open ? `${120 + i * 35}ms` : "0ms" }}
                >
                  <button
                    ref={i === 0 ? firstRef : undefined}
                    type="button"
                    disabled={soon}
                    onClick={() => onAction(item.action)}
                    className={cx(
                      "group flex min-h-11 items-baseline gap-4 text-left",
                      soon ? "cursor-default opacity-45" : "cursor-pointer",
                    )}
                  >
                    <span className="text-[0.65rem] tracking-[0.2em] text-gold-light/80">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cx(
                        "font-display text-[clamp(1.5rem,min(5svh,7vw),3.25rem)] font-light leading-[1.12] transition-transform duration-500",
                        !soon && "group-hover:translate-x-2 group-hover:italic",
                      )}
                    >
                      {item.label}
                    </span>
                    {soon && item.note && (
                      <span className="label-caps !text-[0.55rem] text-sand/70">
                        {item.note}
                      </span>
                    )}
                    {!soon && (
                      <ArrowUpRight
                        className="h-5 w-5 shrink-0 self-center opacity-0 transition-all duration-500 group-hover:opacity-100"
                        strokeWidth={1}
                        aria-hidden
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <div
            className={cx(
              "mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-ivory/15 pt-6 transition-all delay-300 duration-500",
              open ? "opacity-100" : "opacity-0",
            )}
          >
            {sections.booking && (
              <button
                type="button"
                onClick={() => onAction("reserve")}
                className="link-line label-caps min-h-11 cursor-pointer text-ivory"
              >
                Reserve a Stay
              </button>
            )}
            {siteConfig.isDemo && (
              <span className="text-xs tracking-wide text-ivory/60">
                {siteConfig.demoNote}
              </span>
            )}
          </div>
        </nav>

        <div className="relative hidden overflow-hidden lg:block" aria-hidden>
          <OverlayImage open={open}
            loader={unsplashLoader}
            src={menuImage.src}
            alt=""
            fill
            sizes="40vw"
            className={cx(
              "hero-img object-cover transition-transform duration-[1600ms] ease-out",
              open ? "scale-100" : "scale-110",
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-evergreen/55 via-transparent to-evergreen/20" />
          <p className="font-display absolute bottom-8 left-8 max-w-[16rem] text-2xl font-light italic leading-snug text-ivory">
            Slow mornings, endless horizons.
          </p>
        </div>
      </div>
    </div>
  );
}