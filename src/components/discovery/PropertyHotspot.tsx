"use client";

import type { CSSProperties, Ref } from "react";
import { Plus } from "lucide-react";
import type { PropertyHotspot as Hotspot } from "@/data/propertyDiscovery";
import { cx } from "@/lib/utils";

type Props = {
  hotspot: Hotspot;
  index: number;
  active: boolean;
  onSelect: (id: string) => void;
  buttonRef: Ref<HTMLButtonElement>;
};

export function PropertyHotspot({
  hotspot,
  index,
  active,
  onSelect,
  buttonRef,
}: Props) {
  return (
    <button
      ref={buttonRef}
      type="button"
      data-hotspot={hotspot.id}
      aria-label={`${hotspot.title}. ${active ? "Close" : "View"} details`}
      aria-expanded={active}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(hotspot.id);
      }}
      className="group absolute z-20 grid size-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      style={{ left: hotspot.x + "%", top: hotspot.y + "%" }}
    >
      {/* Occasional expanding outer ring to draw the eye (staggered). */}
      <span
        aria-hidden="true"
        className="hotspot-ring pointer-events-none absolute size-10 rounded-full border-2 border-ivory/90 shadow-[0_1px_6px_#081a1955]"
        style={{ "--breathe-delay": `${index * 1.8}s` } as CSSProperties}
      />
      <span
        aria-hidden="true"
        className={cx(
          "relative grid size-10 place-items-center rounded-full border-2 border-ivory shadow-[0_2px_10px_#081a1966] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-110",
          active
            ? "bg-ivory text-ocean ring-2 ring-ocean"
            : "bg-ocean text-ivory",
        )}
      >
        <Plus
          strokeWidth={2}
          className={cx(
            "size-5 motion-safe:transition-transform",
            active && "rotate-45",
          )}
        />
      </span>
      <span
        aria-hidden="true"
        className="absolute bottom-full mb-1 hidden whitespace-nowrap rounded-xs bg-ocean/95 px-3 py-1.5 text-xs font-medium tracking-wide text-ivory md:block"
      >
        {hotspot.shortTitle}
      </span>
    </button>
  );
}
