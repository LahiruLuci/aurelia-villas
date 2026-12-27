"use client";

import { ArrowDownRight } from "lucide-react";
import { discoveryContent } from "@/data/propertyDiscovery";

/**
 * Original fine-line coconut palm frond, drawn as a quiet signature in
 * the negative space beside the editorial introduction. Stroke-draw is
 * driven by the section entrance timeline (class `botanical-path`).
 */
function BotanicalFrond({ className }: { className?: string }) {
  const leaflets = [
    "M118 18 C 96 30, 74 48, 58 74",
    "M122 34 C 98 44, 74 60, 54 88",
    "M126 52 C 102 60, 78 74, 56 102",
    "M130 72 C 108 78, 86 90, 64 116",
    "M134 94 C 114 98, 94 108, 74 130",
    "M138 118 C 120 120, 102 128, 86 146",
    "M118 18 C 136 34, 150 56, 158 84",
    "M122 34 C 142 48, 158 68, 168 96",
    "M126 52 C 148 64, 164 82, 176 108",
    "M130 72 C 152 82, 168 98, 180 122",
    "M134 94 C 154 102, 170 114, 182 136",
  ];
  return (
    <svg
      viewBox="0 0 220 300"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      className={className}
    >
      <path
        className="botanical-path"
        d="M112 292 C 118 210, 122 110, 118 14"
      />
      {leaflets.map((d) => (
        <path key={d} className="botanical-path" d={d} opacity="0.75" />
      ))}
    </svg>
  );
}

export function DiscoveryIntro() {
  return (
    <div className="relative mx-auto grid max-w-[1560px] grid-cols-1 gap-y-10 px-[var(--page-pad)] pt-[clamp(4.5rem,9vw,9.5rem)] md:grid-cols-12 md:gap-x-10 lg:gap-x-16">
      {/* Left — label + headline (7 of 12 columns) */}
      <div className="relative md:col-span-7">
        <div className="flex items-center gap-4">
          <span
            data-discovery="rule"
            className="block h-px w-12 origin-left bg-gold-deep"
            aria-hidden="true"
          />
          <p data-discovery="label" className="label-caps text-gold-deep">
            {discoveryContent.label}
          </p>
        </div>
        <h2 className="discovery-headline font-display mt-7 text-ocean md:mt-9">
          <span className="line-mask">
            <span data-discovery="line">{discoveryContent.headingLineOne}</span>
          </span>
          <span className="line-mask">
            <span data-discovery="line" className="italic text-moss">
              {discoveryContent.headingLineTwo}
            </span>
          </span>
        </h2>
      </div>

      {/* Right — description aligned toward the lower heading (5 of 12) */}
      <div className="relative md:col-span-5 md:flex md:flex-col md:justify-end md:pb-3">
        <BotanicalFrond className="pointer-events-none absolute -top-14 right-2 hidden h-56 w-auto text-gold-deep/30 lg:block" />
        <p
          data-discovery="copy"
          className="relative max-w-[460px] text-[0.97rem] leading-[1.85] text-body-green md:text-[1.05rem]"
        >
          {discoveryContent.description}
        </p>
        <a
          data-discovery="action"
          href="#property-explorer"
          className="group relative mt-8 inline-flex w-fit items-center gap-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ocean"
        >
          <span className="link-line">{discoveryContent.actionLabel}</span>
          <ArrowDownRight
            className="h-4 w-4 text-gold-deep transition-transform duration-500 group-hover:translate-x-1 group-hover:translate-y-1"
            strokeWidth={1.25}
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}
