import { dayChapters } from "@/data/dayExperience";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/**
 * Opacity per photograph layer for a normalized progress (0..1).
 * Only adjacent states blend; geometry is matched across photographs,
 * and the eased fraction keeps intermediate light believable.
 */
export function layerOpacities(progress: number): number[] {
  const scaled = clamp01(progress) * (dayChapters.length - 1);
  const lower = Math.min(Math.floor(scaled), dayChapters.length - 2);
  const t = smoothstep(scaled - lower);
  return dayChapters.map((_, i) => {
    if (i === lower) return 1 - t;
    if (i === lower + 1) return t;
    return 0;
  });
}

/** Piecewise-linear clock between chapter keyframes. */
export function minutesAt(progress: number): number {
  const scaled = clamp01(progress) * (dayChapters.length - 1);
  const lower = Math.min(Math.floor(scaled), dayChapters.length - 2);
  const t = scaled - lower;
  const a = dayChapters[lower].minutes;
  const b = dayChapters[lower + 1].minutes;
  return a + (b - a) * t;
}

export function formatClock(minutes: number): string {
  const total = Math.round(minutes);
  const h24 = Math.floor(total / 60) % 24;
  const m = total % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}

/**
 * Active chapter for a progress value, with hysteresis around the
 * boundaries so slight back-and-forth scrolling does not flicker text.
 */
export function chapterAt(progress: number, current: number): number {
  const scaled = clamp01(progress) * (dayChapters.length - 1);
  let next = current;
  while (next < dayChapters.length - 1 && scaled > next + 0.5 + 0.06) next++;
  while (next > 0 && scaled < next - 0.5 - 0.06) next--;
  return next;
}
