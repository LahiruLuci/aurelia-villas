"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cx } from "@/lib/utils";

type Status = "idle" | "running" | "paused" | "done";
type Phase = "in" | "out";

const TOTAL_MS = 30_000;
const IN_MS = 4_000;
const CYCLE_MS = 10_000;

/**
 * Optional 30-second breathing moment: three cycles of 4s in / 6s out.
 * Starts only on explicit action; no audio, no medical claims.
 * Circle motion is driven by refs (no re-render per frame); React state
 * changes only on status/phase boundaries.
 */
export function BreathingMoment() {
  const reduced = useReducedMotion();
  const [status, setStatus] = useState<Status>("idle");
  const [phase, setPhase] = useState<Phase>("in");
  const [secondsLeft, setSecondsLeft] = useState(30);
  const circleRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const elapsedRef = useRef(0);
  const statusRef = useRef<Status>("idle");
  const phaseRef = useRef<Phase>("in");
  const reducedRef = useRef(reduced);
  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const paint = useCallback((elapsed: number) => {
    const cycle = elapsed % CYCLE_MS;
    const nextPhase: Phase = cycle < IN_MS ? "in" : "out";
    if (nextPhase !== phaseRef.current) {
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
    }
    const left = Math.max(0, Math.ceil((TOTAL_MS - elapsed) / 1000));
    setSecondsLeft((s) => (s === left ? s : left));
    if (ringRef.current) {
      const c = 2 * Math.PI * 54;
      ringRef.current.style.strokeDashoffset = String(
        c * (1 - Math.min(1, elapsed / TOTAL_MS)),
      );
    }
    if (circleRef.current && !reducedRef.current) {
      // Sine-eased expansion 0.72 -> 1 while breathing in, back out after.
      const t =
        nextPhase === "in"
          ? cycle / IN_MS
          : 1 - (cycle - IN_MS) / (CYCLE_MS - IN_MS);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));
      const scale = 0.72 + 0.28 * eased;
      circleRef.current.style.transform = `scale(${scale.toFixed(4)})`;
      circleRef.current.style.opacity = String(0.75 + 0.25 * eased);
    }
  }, []);

  const stopLoop = useCallback(() => cancelAnimationFrame(rafRef.current), []);

  const loop = useCallback(() => {
    const tick = (now: number) => {
      if (statusRef.current !== "running") return;
      const elapsed = elapsedRef.current + (now - startRef.current);
      if (elapsed >= TOTAL_MS) {
        elapsedRef.current = TOTAL_MS;
        paint(TOTAL_MS);
        statusRef.current = "done";
        setStatus("done");
        if (circleRef.current) {
          circleRef.current.style.transform = "scale(0.86)";
          circleRef.current.style.opacity = "0.9";
        }
        return;
      }
      paint(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [paint]);

  const begin = useCallback(() => {
    elapsedRef.current = 0;
    phaseRef.current = "in";
    setPhase("in");
    setSecondsLeft(30);
    startRef.current = performance.now();
    statusRef.current = "running";
    setStatus("running");
    paint(0);
    loop();
  }, [loop, paint]);

  const pause = useCallback(() => {
    if (statusRef.current !== "running") return;
    elapsedRef.current += performance.now() - startRef.current;
    statusRef.current = "paused";
    setStatus("paused");
    stopLoop();
  }, [stopLoop]);

  const resume = useCallback(() => {
    startRef.current = performance.now();
    statusRef.current = "running";
    setStatus("running");
    loop();
  }, [loop]);

  const stop = useCallback(() => {
    stopLoop();
    elapsedRef.current = 0;
    statusRef.current = "idle";
    setStatus("idle");
    setSecondsLeft(30);
    phaseRef.current = "in";
    setPhase("in");
    paint(0);
    if (circleRef.current) circleRef.current.style.transform = "scale(0.86)";
  }, [paint, stopLoop]);

  /* Pause when the tab is hidden; clean up on unmount. */
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(rafRef.current);
    };
  }, [pause]);

  const btn =
    "inline-flex min-h-11 cursor-pointer items-center gap-2 border border-ocean/25 px-5 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-ocean transition-colors hover:border-ocean hover:bg-ocean hover:text-ivory";

  return (
    <div className="mx-auto grid max-w-5xl items-center gap-10 px-[var(--page-pad)] py-16 sm:py-20 lg:grid-cols-[1fr_auto_1fr] lg:gap-16">
      <div className="text-center lg:text-right">
        <p className="label-caps mb-4 text-[#8a6f3e]">Part of the sanctuary</p>
        <h3 className="font-display text-4xl font-light leading-tight text-ocean sm:text-5xl">
          A moment to <span className="italic text-moss">breathe.</span>
        </h3>
        <p className="mt-4 text-[0.95rem] leading-relaxed text-[#4c5a50]">
          Take thirty seconds for yourself.
        </p>
      </div>

      <div className="relative mx-auto h-56 w-56 sm:h-64 sm:w-64" aria-hidden={false}>
        {/* Concentric organic outlines */}
        <div className="absolute inset-0 rounded-[46%_54%_52%_48%/52%_46%_54%_48%] border border-moss/25" />
        <div className="absolute inset-4 rounded-[54%_46%_48%_52%/46%_54%_48%_52%] border border-[#b69865]/35" />
        <div
          ref={circleRef}
          className="absolute inset-8 rounded-[50%_50%_46%_54%/54%_48%_52%_46%] bg-[radial-gradient(circle_at_38%_34%,#eef0e4,#cdd6bf_58%,#a6b3a1)] will-change-transform"
          style={{ transform: "scale(0.86)" }}
        />
        {/* Progress ring */}
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
          <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(16,44,44,0.10)" strokeWidth="1.5" />
          <circle
            ref={ringRef}
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="#b69865"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 54}
            strokeDashoffset={2 * Math.PI * 54}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p aria-live="polite" className="font-display text-2xl italic text-ocean">
            {status === "idle" && "Begin when ready"}
            {(status === "running" || status === "paused") &&
              (phase === "in" ? "Breathe in" : "Breathe out")}
            {status === "done" && "Stillness"}
          </p>
          {(status === "running" || status === "paused") && (
            <p className="mt-1 text-xs tabular-nums tracking-[0.2em] text-[#4c5a50]">
              {secondsLeft}s
            </p>
          )}
        </div>
      </div>

      <div className="text-center lg:text-left">
        {status === "done" ? (
          <>
            <p className="font-display text-2xl italic leading-snug text-moss">
              Carry a little stillness with you.
            </p>
            <button type="button" onClick={begin} className={cx(btn, "mt-6")}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
              Replay
            </button>
          </>
        ) : status === "idle" ? (
          <>
            <button type="button" onClick={begin} className={btn}>
              <Play className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
              Begin a Moment
            </button>
            <p className="mt-4 text-sm text-[#4c5a50]">Follow at your own pace.</p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
              {status === "running" ? (
                <button type="button" onClick={pause} className={btn}>
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
                  Pause
                </button>
              ) : (
                <button type="button" onClick={resume} className={btn}>
                  <Play className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
                  Resume
                </button>
              )}
              <button type="button" onClick={stop} className={btn}>
                <Square className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
                Stop
              </button>
            </div>
            <p className="mt-4 text-sm text-[#4c5a50]">Follow at your own pace.</p>
          </>
        )}
      </div>
    </div>
  );
}
