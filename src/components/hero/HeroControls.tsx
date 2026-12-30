"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { pad2 } from "@/lib/utils";

export function HeroControls({
  index,
  total,
  paused,
  reduced,
  autoplaySeconds,
  progressKey,
  onPrev,
  onNext,
  onTogglePause,
  onProgressEnd,
}: {
  index: number;
  total: number;
  paused: boolean;
  reduced: boolean;
  autoplaySeconds: number;
  progressKey: string;
  onPrev: () => void;
  onNext: () => void;
  onTogglePause: () => void;
  onProgressEnd: () => void;
}) {
  const btn =
    "flex h-11 w-11 cursor-pointer items-center justify-center text-ivory transition-colors duration-300 hover:text-ivory";
  return (
    <div className="flex items-center gap-1 sm:gap-2" role="group" aria-label="Hero slides">
      <span className="text-[0.72rem] font-medium tracking-[0.2em] text-ivory" aria-hidden>
        {pad2(index + 1)}
      </span>
      <span className="relative mx-2 h-px w-16 overflow-hidden bg-ivory/30 sm:w-28" aria-hidden>
        <span
          key={progressKey}
          onAnimationEnd={onProgressEnd}
          className="hero-progress-fill absolute inset-0 bg-gold-light"
          style={{
            animationDuration: `${autoplaySeconds}s`,
            animationPlayState: paused ? "paused" : "running",
          }}
        />
      </span>
      <span className="text-[0.72rem] tracking-[0.2em] text-ivory/60" aria-hidden>
        {pad2(total)}
      </span>
      <span className="sr-only" aria-live={paused ? "polite" : "off"}>
        Slide {index + 1} of {total}
      </span>
      <div className="ml-2 flex items-center sm:ml-4">
        <button type="button" onClick={onPrev} aria-label="Previous slide" className={btn}>
          <ArrowLeft className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.65} aria-hidden />
        </button>
        <button type="button" onClick={onNext} aria-label="Next slide" className={btn}>
          <ArrowRight className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.65} aria-hidden />
        </button>
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={paused ? "Play automatic slides" : "Pause automatic slides"}
          hidden={reduced}
          className={reduced ? "hidden" : btn}
        >
          {paused ? (
            <Play className="h-4 w-4" strokeWidth={1.65} aria-hidden />
          ) : (
            <Pause className="h-4 w-4" strokeWidth={1.65} aria-hidden />
          )}
        </button>
      </div>
    </div>
  );
}
