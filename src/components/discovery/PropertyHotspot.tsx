"use client";

import type { CSSProperties, Ref } from "react";
import { Plus } from "lucide-react";
import type { PropertyHotspot as Hotspot } from "@/data/propertyDiscovery";
import { cx } from "@/lib/utils";

type Props = {
  hotspot: Hotspot;
  index: number;
  active: boolean;
  dimmed: boolean;
  position: { x: number; y: number };
  onSelect: (id: string) => void;
  buttonRef: Ref<HTMLButtonElement>;
};

/**
 * Delicate architectural marker: ivory dot, fine ring, plus symbol,
 * 44px touch target, slow delayed breathing. Desktop hover/focus
 * reveals an editorial label; the label is hidden on touch sizes.
 */
export function PropertyHotspot({
  hotspot,
  index,
  active,
  dimmed,
  position,
  onSelect,
  buttonRef,
}: Props) {
  const labelAlign =
    position.x < 18
      ? "left-0 translate-x-0"
      : position.x > 82
        ? "right-0 translate-x-0"
        : "left-1/2 -translate-x-1/2";
  return (
    <button
      ref={buttonRef}
      type="button"
      data-hotspot={hotspot.id}
      aria-label={`${hotspot.number} — ${hotspot.title}. ${
        active ? "Close details" : "View details"
      }`}
      aria-expanded={active}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(hotspot.id);
      }}
      className={cx(
        "group absolute z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-opacity duration-500",
        dimmed && !active ? "opacity-45" : "opacity-100",
      )}
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
    >
      {/* breathing outer ring */}
      <span
        aria-hidden="true"
        className="hotspot-ring absolute h-9 w-9 rounded-full border border-ivory/80 md:h-10 md:w-10"
        style={{ "--breathe-delay": `${index * 1.35}s` } as CSSProperties}
      />
      {/* fine static ring */}
      <span
        aria-hidden="true"
        className={cx(
          "absolute rounded-full border border-ivory/90 bg-overlay/15 backdrop-blur-[1px] transition-all duration-500",
          active ? "h-10 w-10 md:h-11 md:w-11" : "h-8 w-8 md:h-9 md:w-9",
        )}
      />
      {/* ivory centre dot */}
      <span
        aria-hidden="true"
        className={cx(
          "absolute rounded-full bg-ivory transition-all duration-500",
          active ? "h-2 w-2 opacity-0" : "h-[7px] w-[7px] opacity-100",
        )}
      />
      <Plus
        aria-hidden="true"
        strokeWidth={1.25}
        className={cx(
          "relative h-4 w-4 text-ivory transition-all duration-500",
          active ? "rotate-45 opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
      />
      {/* desktop editorial label */}
      <span
        aria-hidden="true"
        className={cx(
          "pointer-events-none absolute bottom-full mb-3 hidden whitespace-nowrap text-[0.65rem] font-medium uppercase tracking-[0.22em] text-ivory opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block",
          labelAlign,
          active && "opacity-100",
        )}
        style={{ textShadow: "0 1px 12px rgba(8,26,25,0.65)" }}
      >
        {hotspot.number} — {hotspot.title.replace(/^The /, "")}
        <span className="mx-auto mt-2 block h-px w-8 bg-gold-light/80" />
      </span>
    </button>
  );
}
