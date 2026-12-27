"use client";

import { ArrowRight, ArrowLeft, X } from "lucide-react";
import type { PropertyHotspot } from "@/data/propertyDiscovery";
import { cx } from "@/lib/utils";

type Props = {
  hotspot: PropertyHotspot;
  variant: "desktop" | "mobile";
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onAction?: () => void;
};

/**
 * One refined information panel belonging to the photograph.
 * Desktop: deep-evergreen panel floating inside the image, positioned
 * away from the active marker. Mobile: ivory panel below the
 * lower photograph with prev/next navigation and safe-area padding.
 */
export function PropertyFeaturePanel({
  hotspot,
  variant,
  onClose,
  onPrev,
  onNext,
  onAction,
}: Props) {
  const desktop = variant === "desktop";
  return (
    <div
      role="dialog"
      aria-label={`${hotspot.number} — ${hotspot.title}`}
      onClick={(e) => e.stopPropagation()}
      className={cx(
        "panel-reveal z-30",
        desktop
          ? cx(
              "absolute bottom-8 hidden w-[min(350px,38%)] rounded-[3px] bg-ocean px-8 py-8 text-ivory lg:block",
              hotspot.panelSide === "left" ? "left-8" : "right-8",
            )
          : "relative rounded-t-[4px] bg-ivory px-6 pt-6 text-ocean lg:hidden",
      )}
      style={
        desktop
          ? undefined
          : { paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }
      }
    >
      <div className="flex items-start justify-between gap-6">
        <p
          className={cx(
            "panel-item label-caps",
            desktop ? "text-gold-light" : "text-gold-deep",
          )}
          style={{ animationDelay: "0.08s" }}
        >
          {hotspot.number} / {hotspot.category}
        </p>
        <button
          type="button"
          data-panel-close
          onClick={onClose}
          aria-label={`Close ${hotspot.title} details`}
          className={cx(
            "-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-full transition-colors",
            desktop
              ? "text-ivory/80 hover:text-ivory"
              : "text-ocean/70 hover:text-ocean",
          )}
        >
          <X
            className="h-[18px] w-[18px]"
            strokeWidth={1.25}
            aria-hidden="true"
          />
        </button>
      </div>

      <span
        aria-hidden="true"
        className={cx(
          "panel-item mt-4 block h-px w-10",
          desktop ? "bg-gold" : "bg-gold-deep",
        )}
        style={{ animationDelay: "0.07s" }}
      />
      <h3
        className="panel-item font-display mt-4 text-[1.9rem] font-light leading-[1.08]"
        style={{ animationDelay: "0.09s" }}
      >
        {hotspot.title}
      </h3>
      <p
        className={cx(
          "panel-item mt-3 text-[0.92rem] leading-[1.75]",
          desktop ? "text-sand/90" : "text-body-green",
        )}
        style={{ animationDelay: "0.11s" }}
      >
        {hotspot.description}
      </p>

      <div
        className="panel-item mt-6 flex items-center justify-between gap-4"
        style={{ animationDelay: "0.13s" }}
      >
        {hotspot.action && hotspot.actionLabel ? (
          <button
            type="button"
            onClick={onAction}
            className={cx(
              "group inline-flex items-center gap-2.5 text-[0.68rem] font-medium uppercase tracking-[0.22em]",
              desktop ? "text-ivory" : "text-ocean",
            )}
          >
            <span className="link-line">{hotspot.actionLabel}</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-gold transition-transform duration-500 group-hover:translate-x-1"
              strokeWidth={1.25}
              aria-hidden="true"
            />
          </button>
        ) : (
          <span aria-hidden="true" />
        )}

        <span className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous feature"
            className={cx(
              "flex h-11 w-11 items-center justify-center rounded-full border transition-colors",
              desktop
                ? "border-ivory/55 text-ivory/85 hover:border-ivory/60"
                : "border-ocean/20 text-ocean/80 hover:border-ocean/50",
            )}
          >
            <ArrowLeft
              className="h-4 w-4"
              strokeWidth={1.25}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next feature"
            className={cx(
              "flex h-11 w-11 items-center justify-center rounded-full border transition-colors",
              desktop
                ? "border-ivory/55 text-ivory/85 hover:border-ivory/60"
                : "border-ocean/20 text-ocean/80 hover:border-ocean/50",
            )}
          >
            <ArrowRight
              className="h-4 w-4"
              strokeWidth={1.25}
              aria-hidden="true"
            />
          </button>
        </span>
      </div>
    </div>
  );
}
