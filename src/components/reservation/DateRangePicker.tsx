"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  addDaysISO,
  formatDateShort,
  nightsBetween,
  parseISODate,
  plural,
  todayInColombo,
  toISODate,
} from "@/lib/reservation";
import { cx } from "@/lib/utils";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function monthCells(year: number, month: number): (string | null)[] {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7; // Monday-first
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++) cells.push(toISODate(year, month, d));
  return cells;
}

function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

/**
 * Custom Aurelia date-range calendar. Two months on desktop, one month
 * in the mobile sheet. Dates are YYYY-MM-DD strings; past dates (property
 * timezone) are disabled. No availability is implied — this is an enquiry.
 */
export function DateRangePicker({
  checkIn,
  checkOut,
  onApply,
  onClose,
}: {
  checkIn: string;
  checkOut: string;
  onApply: (checkIn: string, checkOut: string) => void;
  onClose: () => void;
}) {
  const today = useMemo(() => todayInColombo(), []);
  const todayParts = parseISODate(today)!;
  const initial = parseISODate(checkIn) ?? todayParts;
  const [base, setBase] = useState({ year: initial.y, month: initial.m });
  const [draftIn, setDraftIn] = useState(checkIn);
  const [draftOut, setDraftOut] = useState(checkOut);
  const [hover, setHover] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);

  const canPrev =
    base.year > todayParts.y ||
    (base.year === todayParts.y && base.month > todayParts.m);
  const nights = nightsBetween(draftIn, draftOut);
  const rangeEnd = draftOut || (draftIn && hover > draftIn ? hover : "");

  const pick = (iso: string) => {
    if (!draftIn || (draftIn && draftOut) || iso <= draftIn) {
      setDraftIn(iso);
      setDraftOut("");
    } else {
      setDraftOut(iso);
    }
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>("[data-date]");
    if (!target?.dataset.date) return;
    const delta =
      e.key === "ArrowRight" ? 1
      : e.key === "ArrowLeft" ? -1
      : e.key === "ArrowDown" ? 7
      : e.key === "ArrowUp" ? -7
      : 0;
    if (!delta) return;
    e.preventDefault();
    const next = addDaysISO(target.dataset.date, delta);
    if (next < today) return;
    const parts = parseISODate(next)!;
    const second = shiftMonth(base.year, base.month, 1);
    const inView =
      (parts.y === base.year && parts.m === base.month) ||
      (parts.y === second.year && parts.m === second.month);
    if (!inView) setBase({ year: parts.y, month: parts.m });
    requestAnimationFrame(() => {
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-date="${next}"]`)
        ?.focus();
    });
  };

  const renderMonth = (year: number, month: number, className?: string) => (
    <div className={className}>
      <p className="font-display text-xl font-light text-ocean">
        {MONTHS[month - 1]}{" "}
        <span className="text-ocean/50">{year}</span>
      </p>
      <div className="mt-4 grid grid-cols-7" role="row">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="flex h-8 items-center justify-center text-[0.62rem] font-medium uppercase tracking-[0.14em] text-ocean/45"
            aria-hidden
          >
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {monthCells(year, month).map((iso, i) => {
          if (!iso) return <span key={`blank-${i}`} className="h-11" aria-hidden />;
          const disabled = iso < today;
          const isStart = iso === draftIn;
          const isEnd = iso === draftOut;
          const inRange = Boolean(draftIn && rangeEnd && iso > draftIn && iso < rangeEnd);
          const day = Number(iso.slice(8));
          return (
            <button
              key={iso}
              type="button"
              data-date={iso}
              disabled={disabled}
              onClick={() => pick(iso)}
              onMouseEnter={() => setHover(iso)}
              onFocus={() => setHover(iso)}
              aria-label={`${formatDateShort(iso)} ${iso.slice(0, 4)}${isStart ? ", selected check-in" : ""}${isEnd ? ", selected check-out" : ""}`}
              aria-pressed={isStart || isEnd}
              className={cx(
                "relative flex h-11 cursor-pointer items-center justify-center text-[0.95rem] transition-colors",
                disabled && "cursor-not-allowed text-ocean/25",
                !disabled && !isStart && !isEnd && "text-ocean hover:bg-sand/60",
                inRange && "bg-[#dfe5d8] hover:bg-[#dfe5d8]",
                (isStart || isEnd) && "bg-ocean font-medium text-ivory",
                iso === today && !isStart && !isEnd &&
                  "underline decoration-gold decoration-1 underline-offset-4",
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );

  const second = shiftMonth(base.year, base.month, 1);

  return (
    <div className="flex max-h-[86dvh] flex-col bg-ivory text-ocean">
      <div className="flex items-start justify-between px-6 pt-6 sm:px-8">
        <div>
          <p className="label-caps !text-[0.62rem] text-gold">Your dates</p>
          <p className="mt-2 font-display text-2xl font-light" aria-live="polite">
            {draftIn
              ? `${formatDateShort(draftIn)}${draftOut ? ` – ${formatDateShort(draftOut)}` : " – select check-out"}`
              : "Select check-in"}
            {nights > 0 && (
              <span className="ml-3 align-middle font-sans text-xs uppercase tracking-[0.18em] text-ocean/60">
                {plural(nights, "Night")}
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close calendar"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-ocean/70 transition-colors hover:text-ocean"
        >
          <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
        </button>
      </div>

      <div className="relative overflow-y-auto px-6 pb-2 pt-4 sm:px-8">
        <div className="pointer-events-none absolute inset-x-6 top-4 z-10 flex justify-between sm:inset-x-8">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => setBase((b) => shiftMonth(b.year, b.month, -1))}
            aria-label="Previous month"
            className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center text-ocean/70 transition-colors hover:text-ocean disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.25} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setBase((b) => shiftMonth(b.year, b.month, 1))}
            aria-label="Next month"
            className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center text-ocean/70 transition-colors hover:text-ocean"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.25} aria-hidden />
          </button>
        </div>
        <div
          ref={gridRef}
          onKeyDown={onGridKey}
          onMouseLeave={() => setHover("")}
          className="grid gap-10 px-2 md:grid-cols-2 md:px-10"
          role="group"
          aria-label="Choose check-in and check-out dates"
        >
          {renderMonth(base.year, base.month)}
          {renderMonth(second.year, second.month, "hidden md:block")}
        </div>
      </div>

      <div
        className="flex items-center justify-between gap-4 border-t border-ocean/10 px-6 py-4 sm:px-8"
        style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={() => {
            setDraftIn("");
            setDraftOut("");
          }}
          className="link-line min-h-11 cursor-pointer text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ocean/70 hover:text-ocean"
        >
          Clear dates
        </button>
        <button
          type="button"
          disabled={!draftIn || !draftOut}
          onClick={() => onApply(draftIn, draftOut)}
          className="btn-fill btn-fill-dark min-h-12 cursor-pointer border border-ocean bg-ocean px-7 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory disabled:cursor-not-allowed disabled:opacity-40"
        >
          Apply dates
        </button>
      </div>
    </div>
  );
}
