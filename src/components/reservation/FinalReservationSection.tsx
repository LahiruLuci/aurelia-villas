"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  House,
  Minus,
  Plus,
  Users,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { villas } from "@/data/villas";
import { unsplashLoader } from "@/lib/imageLoader";
import {
  capacityIssue,
  formatDateShort,
  plural,
  staySummary,
} from "@/lib/reservation";
import type { ReservationInquiry } from "@/types/booking";
import { gsap, registerGsap, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DateRangePicker } from "./DateRangePicker";
import { cx } from "@/lib/utils";

type Popover = "dates" | "guests" | "villa" | null;

const fieldLabel = "label-caps !text-[0.6rem] text-ocean/55";
const fieldValue =
  "mt-1.5 flex items-center gap-2 font-display text-[1.15rem] font-light leading-tight text-ocean sm:text-[1.3rem]";

/**
 * Phase 10 — cinematic closing invitation + floating reservation bar.
 * Shares one inquiry state with the reservation panel and villa
 * collection (lifted in AureliaExperience); this bar never owns a copy.
 */
export function FinalReservationSection({
  inquiry,
  onChange,
  onCheckAvailability,
  onOverlayChange,
}: {
  inquiry: ReservationInquiry;
  onChange: (next: ReservationInquiry) => void;
  onCheckAvailability: () => void;
  onOverlayChange?: (open: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [popover, setPopover] = useState<Popover>(null);
  const [notice, setNotice] = useState("");
  const [guestDraft, setGuestDraft] = useState({
    adults: inquiry.adults,
    children: inquiry.children,
  });
  const lastTrigger = useRef<HTMLElement | null>(null);

  const villa = villas.find((v) => v.id === inquiry.villaId);
  const summary = staySummary(inquiry);
  const capacity = capacityIssue(inquiry);
  const guestLabel = [
    plural(inquiry.adults, "Adult"),
    ...(inquiry.children > 0
      ? [plural(inquiry.children, "Child", "Children")]
      : []),
  ].join(", ");

  const openPopover = (kind: Exclude<Popover, null>, trigger: HTMLElement) => {
    lastTrigger.current = trigger;
    if (kind === "guests")
      setGuestDraft({ adults: inquiry.adults, children: inquiry.children });
    setPopover((current) => (current === kind ? null : kind));
  };

  const closePopover = useCallback(() => {
    setPopover(null);
    lastTrigger.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    onOverlayChange?.(popover !== null);
    if (!popover) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopover();
    };
    const onPointer = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node))
        setPopover(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [popover, closePopover, onOverlayChange]);

  /* Scroll-controlled entrance: contained photograph expands to full
     width; headline masks reveal; the bar rises. Reverses naturally. */
  useGSAP(
    () => {
      registerGsap();
      if (reduced || !sectionRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          "[data-closing-frame]",
          { clipPath: "inset(0% 7% 0% 7%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 92%",
              end: "top 18%",
              scrub: 0.7,
            },
          },
        );
        gsap.fromTo(
          "[data-closing-img]",
          { scale: 1.08 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 92%",
              end: "top 18%",
              scrub: 0.7,
            },
          },
        );
      });
      gsap.fromTo(
        "[data-closing-reveal]",
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.15,
          ease: "power4.out",
          stagger: 0.12,
          scrollTrigger: { trigger: "[data-closing-copy]", start: "top 78%", once: true },
        },
      );
      gsap.fromTo(
        "[data-closing-fade]",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: "[data-closing-copy]", start: "top 78%", once: true },
        },
      );
      gsap.fromTo(
        "[data-reservation-bar]",
        { opacity: 0, y: 44 },
        {
          opacity: 1,
          y: 0,
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-reservation-bar]", start: "top 96%", once: true },
        },
      );
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reduced] },
  );

  const checkAvailability = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!inquiry.checkIn || !inquiry.checkOut) {
      setNotice("Please choose your check-in and check-out dates first.");
      openPopover("dates", e.currentTarget);
      return;
    }
    if (capacity) {
      setNotice(capacity);
      return;
    }
    setNotice("");
    onCheckAvailability();
  };

  const guestCapacity = villa
    ? capacityIssue({ ...inquiry, ...guestDraft })
    : null;

  const stepper = (
    label: string,
    value: number,
    min: number,
    max: number,
    set: (value: number) => void,
    hint: string,
  ) => (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p className="font-display text-xl font-light text-ocean">{label}</p>
        <p className="mt-0.5 text-xs text-ocean/55">{hint}</p>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={value <= min}
          onClick={() => set(value - 1)}
          aria-label={`Remove one ${label.toLowerCase().replace(/s$/, "")}`}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ocean/30 text-ocean transition-colors hover:border-ocean disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Minus className="h-4 w-4" strokeWidth={1.25} aria-hidden />
        </button>
        <span className="w-6 text-center font-display text-2xl font-light text-ocean" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          disabled={value >= max}
          onClick={() => set(value + 1)}
          aria-label={`Add one ${label.toLowerCase().replace(/s$/, "")}`}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ocean/30 text-ocean transition-colors hover:border-ocean disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus className="h-4 w-4" strokeWidth={1.25} aria-hidden />
        </button>
      </div>
    </div>
  );

  const popoverShell = (kind: Exclude<Popover, null>, content: React.ReactNode, wide = false) =>
    popover === kind ? (
      <>
        <button
          type="button"
          aria-label="Close selector"
          onClick={closePopover}
          className="fixed inset-0 z-[65] cursor-pointer bg-overlay/50 backdrop-blur-[2px] md:hidden"
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            kind === "dates" ? "Choose your dates"
            : kind === "guests" ? "Choose guests"
            : "Choose a preferred villa"
          }
          className={cx(
            "panel-reveal fixed inset-x-0 bottom-0 z-[66] shadow-2xl md:absolute md:inset-x-auto md:bottom-[calc(100%+14px)] md:right-0 md:z-30",
            wide ? "md:w-[min(46rem,92vw)]" : "md:w-[min(26rem,92vw)]",
          )}
        >
          {content}
        </div>
      </>
    ) : null;

  const fieldButton = (
    kind: Exclude<Popover, null>,
    label: string,
    value: string,
    icon: React.ReactNode,
    className?: string,
  ) => (
    <button
      type="button"
      onClick={(e) => openPopover(kind, e.currentTarget)}
      aria-haspopup="dialog"
      aria-expanded={popover === kind}
      className={cx(
        "group min-h-[4.5rem] w-full cursor-pointer px-5 py-4 text-left transition-colors hover:bg-pearl sm:px-6",
        className,
      )}
    >
      <span className={fieldLabel}>{label}</span>
      <span className={fieldValue}>
        {icon}
        <span className={cx(!value && "text-ocean/45")}>{value || "Select date"}</span>
        <ChevronDown
          className={cx(
            "ml-auto h-4 w-4 shrink-0 text-ocean/45 transition-transform duration-300",
            popover === kind && "rotate-180",
          )}
          strokeWidth={1.25}
          aria-hidden
        />
      </span>
    </button>
  );

  return (
    <section id="reserve" ref={sectionRef} className="bg-[#f3efe5]">
      <div data-closing-frame className="relative overflow-hidden bg-evergreen">
        <div className="relative h-[86svh] min-h-[34rem] md:h-[92svh] md:min-h-[46.5rem]">
          {/* Responsive picture: only one closing photograph downloads. */}
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet={`${siteConfig.closing.mobileImage.replace("w=1080", "w=750").replace("h=1350", "h=938")} 750w, ${siteConfig.closing.mobileImage} 1080w`}
              sizes="100vw"
            />
            <img
              data-closing-img
              src={siteConfig.closing.image}
              srcSet={`${siteConfig.closing.image.replace("w=2400", "w=1280").replace("h=1350", "h=720")} 1280w, ${siteConfig.closing.image.replace("w=2400", "w=1920").replace("h=1350", "h=1080")} 1920w, ${siteConfig.closing.image} 2400w`}
              sizes="100vw"
              alt={siteConfig.closing.alt}
              loading="eager"
              fetchPriority="low"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[50%_55%] saturate-[0.88] md:object-[50%_58%]"
            />
          </picture>
          <div
            className="absolute inset-0 bg-gradient-to-b from-overlay/55 via-overlay/10 to-overlay/70"
            aria-hidden
          />
          <div
            data-closing-copy
            className="absolute inset-x-0 top-0 px-[var(--page-pad)] pt-[calc(var(--nav-h)+2.5rem)] text-center text-ivory"
          >
            <p data-closing-fade className="label-caps flex items-center justify-center gap-4 text-gold-light">
              <span className="h-px w-10 bg-gold/70" aria-hidden />
              Your Aurelia Escape
              <span className="h-px w-10 bg-gold/70" aria-hidden />
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.9rem,11vw,4rem)] font-light leading-[1.02] tracking-[-0.015em] md:text-[clamp(4.25rem,7.5vw,8.125rem)] md:leading-[0.98]">
              <span className="line-mask">
                <span data-closing-reveal>Some journeys</span>
              </span>
              <span className="line-mask">
                <span data-closing-reveal className="italic text-gold-light">
                  stay with you.
                </span>
              </span>
            </h2>
            <p data-closing-fade className="mx-auto mt-5 max-w-md text-[0.95rem] leading-relaxed text-ivory/85 sm:text-base">
              Your private escape on the southern coast of Sri Lanka is waiting.
            </p>
            <button
              type="button"
              data-closing-fade
              onClick={() =>
                barRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" })
              }
              className="btn-fill group mt-7 inline-flex min-h-12 cursor-pointer items-center gap-3 border border-ivory/70 px-7 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory transition-colors duration-500 hover:text-ocean"
            >
              Plan Your Stay
              <ArrowRight className="btn-arrow h-4 w-4" strokeWidth={1.25} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* Floating reservation bar overlapping photo → footer transition */}
      <div className="relative z-20 mx-auto -mt-24 w-full max-w-[1400px] px-4 sm:px-6 md:-mt-28 lg:px-10">
        <div ref={barRef} data-reservation-bar className="relative bg-ivory shadow-[0_24px_60px_rgba(7,27,25,0.28)]">
          <div className="grid grid-cols-2 lg:grid-cols-[1fr_1fr_1.15fr_1.3fr_auto]">
            <div className="border-b border-r border-ocean/10 lg:border-b-0">
              {fieldButton(
                "dates",
                "Check-in",
                inquiry.checkIn ? formatDateShort(inquiry.checkIn) : "",
                <CalendarDays className="h-[1.05rem] w-[1.05rem] shrink-0 text-gold" strokeWidth={1.25} aria-hidden />,
              )}
            </div>
            <div className="border-b border-ocean/10 lg:border-b-0 lg:border-r">
              {fieldButton(
                "dates",
                "Check-out",
                inquiry.checkOut ? formatDateShort(inquiry.checkOut) : "",
                <CalendarDays className="h-[1.05rem] w-[1.05rem] shrink-0 text-gold" strokeWidth={1.25} aria-hidden />,
              )}
            </div>
            <div className="col-span-2 border-b border-ocean/10 sm:col-span-1 sm:border-r lg:border-b-0">
              {fieldButton(
                "guests",
                "Guests",
                guestLabel,
                <Users className="h-[1.05rem] w-[1.05rem] shrink-0 text-gold" strokeWidth={1.25} aria-hidden />,
              )}
            </div>
            <div className="col-span-2 border-b border-ocean/10 sm:col-span-1 lg:border-b-0 lg:border-r">
              {fieldButton(
                "villa",
                "Preferred Villa",
                villa ? villa.name : "Any Villa",
                <House className="h-[1.05rem] w-[1.05rem] shrink-0 text-gold" strokeWidth={1.25} aria-hidden />,
              )}
            </div>
            <button
              type="button"
              onClick={checkAvailability}
              className="btn-fill btn-fill-dark group col-span-2 flex min-h-16 cursor-pointer items-center justify-center gap-3 bg-ocean px-8 py-4 text-[0.74rem] font-medium uppercase tracking-[0.22em] text-ivory sm:col-span-2 lg:col-span-1 lg:min-h-full"
            >
              Check Availability
              <ArrowRight className="btn-arrow h-4 w-4" strokeWidth={1.25} aria-hidden />
            </button>
          </div>

          {(summary || notice || capacity) && (
            <div className="border-t border-ocean/10 px-5 py-4 sm:px-6" aria-live="polite">
              {summary && (
                <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-display text-xl font-light text-ocean">{summary.range}</span>
                  <span className="text-xs uppercase tracking-[0.16em] text-ocean/60">{summary.detail}</span>
                </p>
              )}
              {(notice || capacity) && (
                <p className="mt-1 text-sm leading-relaxed text-[#a44a3f]" role="alert">
                  {notice || capacity}
                </p>
              )}
            </div>
          )}

          {popoverShell(
            "dates",
            <DateRangePicker
              checkIn={inquiry.checkIn}
              checkOut={inquiry.checkOut}
              onApply={(checkIn, checkOut) => {
                onChange({ ...inquiry, checkIn, checkOut });
                setNotice("");
                closePopover();
              }}
              onClose={closePopover}
            />,
            true,
          )}

          {popoverShell(
            "guests",
            <div className="bg-ivory px-6 py-4 text-ocean sm:px-8">
              <div className="flex items-start justify-between pt-2">
                <div>
                  <p className="label-caps !text-[0.62rem] text-gold">Guests</p>
                  <p className="mt-2 font-display text-2xl font-light">Who is travelling?</p>
                </div>
                <button
                  type="button"
                  onClick={closePopover}
                  aria-label="Close guest selector"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center text-ocean/70 hover:text-ocean"
                >
                  <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
                </button>
              </div>
              <div className="divide-y divide-ocean/10">
                {stepper("Adults", guestDraft.adults, 1, 12, (adults) =>
                  setGuestDraft((g) => ({ ...g, adults })), "Ages 13 and above")}
                {stepper("Children", guestDraft.children, 0, 12, (children) =>
                  setGuestDraft((g) => ({ ...g, children })), "Ages 0 to 12")}
              </div>
              {villa && (
                <p className="pb-1 text-xs leading-relaxed text-ocean/60">
                  {villa.name} accommodates up to {villa.guestCapacity} guests.
                </p>
              )}
              {guestCapacity && (
                <p className="pb-1 text-sm leading-relaxed text-[#a44a3f]" role="alert">
                  {guestCapacity}
                </p>
              )}
              <div
                className="flex justify-end border-t border-ocean/10 py-4"
                style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange({ ...inquiry, ...guestDraft });
                    closePopover();
                  }}
                  className="btn-fill btn-fill-dark min-h-12 cursor-pointer border border-ocean bg-ocean px-7 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory"
                >
                  Apply Guests
                </button>
              </div>
            </div>,
          )}

          {popoverShell(
            "villa",
            <div className="max-h-[86dvh] overflow-y-auto bg-ivory px-6 py-4 text-ocean sm:px-8">
              <div className="flex items-start justify-between pt-2">
                <div>
                  <p className="label-caps !text-[0.62rem] text-gold">Preferred Villa</p>
                  <p className="mt-2 font-display text-2xl font-light">Where would you like to stay?</p>
                </div>
                <button
                  type="button"
                  onClick={closePopover}
                  aria-label="Close villa selector"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center text-ocean/70 hover:text-ocean"
                >
                  <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
                </button>
              </div>
              <div className="divide-y divide-ocean/10 pb-4" role="listbox" aria-label="Preferred villa">
                <button
                  type="button"
                  role="option"
                  aria-selected={!inquiry.villaId}
                  onClick={() => {
                    onChange({ ...inquiry, villaId: "" });
                    setNotice("");
                    closePopover();
                  }}
                  className="flex min-h-[4.5rem] w-full cursor-pointer items-center gap-4 py-3 text-left transition-colors hover:bg-pearl"
                >
                  <span className="flex h-14 w-[4.5rem] shrink-0 items-center justify-center bg-evergreen font-display text-lg italic text-gold-light">
                    Any
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl font-light">Any Villa</span>
                    <span className="mt-0.5 block text-xs text-ocean/55">
                      Recommend a suitable villa for our party
                    </span>
                  </span>
                  {!inquiry.villaId && <Check className="h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} aria-hidden />}
                </button>
                {villas.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={inquiry.villaId === option.id}
                    onClick={() => {
                      onChange({ ...inquiry, villaId: option.id });
                      setNotice("");
                      closePopover();
                    }}
                    className="flex min-h-[4.5rem] w-full cursor-pointer items-center gap-4 py-3 text-left transition-colors hover:bg-pearl"
                  >
                    <span className="relative h-14 w-[4.5rem] shrink-0 overflow-hidden">
                      <Image
                        loader={unsplashLoader}
                        src={option.image}
                        alt=""
                        fill
                        sizes="72px"
                        quality={60}
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl font-light">{option.name}</span>
                      <span className="mt-0.5 block text-xs text-ocean/55">
                        {option.category} · Up to {option.guestCapacity} guests
                      </span>
                    </span>
                    {inquiry.villaId === option.id && (
                      <Check className="h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} aria-hidden />
                    )}
                  </button>
                ))}
              </div>
              <div style={{ paddingBottom: "env(safe-area-inset-bottom)" }} />
            </div>,
          )}
        </div>
        <p className="px-2 pb-2 pt-5 text-center text-sm italic text-ocean/60">
          Tell us when you would like to visit, and we will help you plan the rest.
        </p>
      </div>
    </section>
  );
}
