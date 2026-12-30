"use client";

import { explore } from "@/config/navigation";
import { ArrowRight } from "lucide-react";
import { discoveryContent } from "@/data/propertyDiscovery";
import { BrandMark } from "@/components/ui/BrandLogo";

/** Quiet editorial closing detail; action opens the existing villa preview. */
export function DiscoveryClosing({
  onExploreVillas,
}: {
  onExploreVillas: () => void;
}) {
  return (
    <div className="mx-auto max-w-[1560px] px-[var(--page-pad)] pb-[clamp(4.5rem,8vw,7.5rem)] pt-14 md:pt-20">
      <div
        data-discovery="closing"
        className="flex flex-col items-center gap-7 text-center md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-10 md:text-left"
      >
        <BrandMark className="h-5 w-10 text-gold-deep md:justify-self-start" />
        <p className="font-display text-[clamp(1.7rem,3.4vw,2.6rem)] font-light italic leading-[1.15] text-ocean">
          {discoveryContent.closingLine}
        </p>
        <button
          type="button"
          onClick={onExploreVillas}
          className="group inline-flex items-center gap-3 whitespace-nowrap text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ocean md:justify-self-end"
        >
          <span className="link-line">{explore.action === "villas" ? discoveryContent.closingActionLabel : explore.label}</span>
          <ArrowRight
            className="h-4 w-4 text-gold-deep transition-transform duration-500 group-hover:translate-x-1"
            strokeWidth={1.25}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
