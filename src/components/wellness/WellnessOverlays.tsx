"use client";

import { useEffect, useRef, useState } from "react";
import { OverlayImage } from "@/components/ui/OverlayImage";
import { ArrowRight, Check, Copy, MessageCircle, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  wellnessRituals,
  wellnessTimeOptions,
  type WellnessRitual,
} from "@/data/wellness";
import { unsplashLoader } from "@/lib/imageLoader";
import { todayInColombo } from "@/lib/reservation";
import { cx } from "@/lib/utils";

/** Shared overlay behaviour: Escape, focus trap, initial focus. */
function useOverlay(
  open: boolean,
  onClose: () => void,
  panelRef: React.RefObject<HTMLDivElement | null>,
  closeRef: React.RefObject<HTMLButtonElement | null>,
) {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(
      () => closeRef.current?.focus({ preventScroll: true }),
      420,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const els = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input, select, textarea, a[href]',
        );
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, panelRef, closeRef]);
}

const shell = (open: boolean) =>
  cx("fixed inset-0 z-[70]", !open && "pointer-events-none");
const backdrop = (open: boolean) =>
  cx(
    "backdrop-fade absolute inset-0 cursor-pointer bg-overlay/55 backdrop-blur-[2px]",
    open ? "opacity-100" : "opacity-0",
  );
const panel = (open: boolean) =>
  cx(
    "panel-slide absolute inset-x-0 bottom-0 max-h-[94dvh] overflow-y-auto bg-pearl text-ocean shadow-2xl",
    "sm:inset-x-auto sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:w-[min(31rem,92vw)]",
    open
      ? "translate-y-0 sm:translate-x-0"
      : "translate-y-full sm:translate-x-full sm:translate-y-0",
  );

export function RitualDetails({
  ritual,
  open,
  onClose,
  onEnquire,
}: {
  ritual: WellnessRitual;
  open: boolean;
  onClose: () => void;
  onEnquire: (id: string) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useOverlay(open, onClose, panelRef, closeRef);

  return (
    <div aria-hidden={!open} inert={!open} className={shell(open)}>
      <button
        type="button"
        aria-label="Close ritual details"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={backdrop(open)}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ritual-details-title"
        className={panel(open)}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <OverlayImage open={open}
            loader={unsplashLoader}
            src={ritual.image}
            alt={ritual.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, 31rem"
            className="object-cover"
            style={{ objectPosition: ritual.imagePosition }}
          />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center bg-pearl/90 text-ocean transition-colors hover:bg-pearl"
          >
            <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
          </button>
        </div>
        <div className="px-6 py-8 sm:px-9">
          <p className="label-caps mb-3 flex items-center gap-3 text-[#8a6f3e]">
            <span className="h-px w-8 bg-[#b69865]" aria-hidden />
            {ritual.category}
          </p>
          <h3
            id="ritual-details-title"
            className="font-display text-4xl font-light leading-tight"
          >
            {ritual.name}
          </h3>
          <p className="mt-3 text-sm tracking-[0.14em] text-[#4c5a50]">
            {ritual.duration} · {ritual.setting}
          </p>
          <p className="mt-5 leading-[1.8] text-[#3f4c43]">
            {ritual.description}
          </p>
          <h4 className="label-caps mt-8 text-ocean/70">What to expect</h4>
          <ul className="mt-4 divide-y divide-[#d7d5c9] border-y border-[#d7d5c9]">
            {ritual.highlights.map((h) => (
              <li key={h} className="flex items-center gap-3 py-3 text-[0.95rem]">
                <Check className="h-4 w-4 shrink-0 text-moss" strokeWidth={1.5} aria-hidden />
                {h}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-ocean/55">
            {siteConfig.isDemo && "Demonstration treatment information. "}Availability is confirmed by
            the property after enquiry.
          </p>
          <button
            type="button"
            onClick={() => onEnquire(ritual.id)}
            className="btn-fill btn-fill-dark mt-7 flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 bg-ocean text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ivory transition-colors hover:text-ivory"
          >
            Enquire About This Ritual
            <ArrowRight className="btn-arrow h-4 w-4" strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

interface EnquiryForm {
  date: string;
  timeOfDay: string;
  ritualId: string;
  guests: number;
  message: string;
}

function prettyDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function buildMessage(form: EnquiryForm): string {
  const ritual =
    wellnessRituals.find((r) => r.id === form.ritualId)?.name ?? "Wellness";
  const lines = [
    `Hello ${siteConfig.name}, I would like to enquire about a wellness ritual.`,
    "",
    `Ritual: ${ritual}`,
    `Preferred date: ${prettyDate(form.date)}`,
    `Preferred time: ${form.timeOfDay}`,
    `Guests: ${form.guests}`,
  ];
  if (form.message.trim()) lines.push("", form.message.trim());
  return lines.join("\n");
}

export function WellnessEnquiry({
  open,
  initialRitualId,
  onClose,
}: {
  open: boolean;
  initialRitualId: string;
  onClose: () => void;
}) {
  const [form, setForm] = useState<EnquiryForm>({
    date: "",
    timeOfDay: "Flexible",
    ritualId: wellnessRituals[0].id,
    guests: 1,
    message: "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<"date" | "guests" | "ritualId", string>>
  >({});
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [prevOpen, setPrevOpen] = useState(false);
  if (open && !prevOpen) {
    setPrevOpen(true);
    setForm((f) => ({ ...f, ritualId: initialRitualId || f.ritualId }));
    setPreview(null);
    setCopied(false);
    setErrors({});
  } else if (!open && prevOpen) {
    setPrevOpen(false);
  }

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useOverlay(open, onClose, panelRef, closeRef);
  const [today, setToday] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setToday(todayInColombo()), 0);
    return () => clearTimeout(t);
  }, []);

  const set = <K extends keyof EnquiryForm>(key: K, value: EnquiryForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setPreview(null);
    setCopied(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!form.date) errs.date = "Please choose a preferred date.";
    else if (form.date < todayInColombo())
      errs.date = "The date cannot be in the past.";
    if (!Number.isInteger(form.guests) || form.guests < 1)
      errs.guests = "At least one guest is required.";
    else if (form.guests > 20) errs.guests = "Please keep guests to 20 or fewer.";
    if (!form.ritualId) errs.ritualId = "Please choose a ritual.";
    setErrors(errs);
    setPreview(Object.keys(errs).length ? null : buildMessage(form));
  };

  const copyPreview = async () => {
    if (!preview) return;
    try {
      await navigator.clipboard.writeText(preview);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const whatsappNumber = siteConfig.contact.whatsappNumber.replace(/\D/g, "");
  const labelCls = "label-caps !text-[0.62rem] text-ocean/70";
  const errCls = "mt-1.5 text-xs text-[#a44a3f]";

  return (
    <div aria-hidden={!open} inert={!open} className={shell(open)}>
      <button
        type="button"
        aria-label="Close wellness enquiry"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={backdrop(open)}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wellness-enquiry-title"
        className={panel(open)}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-start justify-between px-6 pb-2 pt-7 sm:px-9 sm:pt-9">
          <div>
            <p className="label-caps mb-3 flex items-center gap-3 text-[#8a6f3e]">
              <span className="h-px w-8 bg-[#b69865]" aria-hidden />
              The Wellness Sanctuary
            </p>
            <h3
              id="wellness-enquiry-title"
              className="font-display text-4xl font-light leading-tight"
            >
              Enquire About <span className="italic text-moss">Wellness</span>
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ocean/70">
              Share a preferred date and we will prepare your enquiry.
              Nothing is booked or confirmed yet.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-ocean/70 transition-colors hover:text-ocean"
          >
            <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
          </button>
        </div>

        <form onSubmit={submit} noValidate className="space-y-6 px-6 pb-9 pt-4 sm:px-9">
          <div>
            <label htmlFor="wellness-ritual" className={labelCls}>
              Ritual
            </label>
            <select
              id="wellness-ritual"
              value={form.ritualId}
              aria-invalid={Boolean(errors.ritualId)}
              onChange={(e) => set("ritualId", e.target.value)}
              className="field cursor-pointer"
            >
              {wellnessRituals.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} — {r.duration}
                </option>
              ))}
            </select>
            {errors.ritualId && <p className={errCls}>{errors.ritualId}</p>}
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label htmlFor="wellness-date" className={labelCls}>
                Preferred date
              </label>
              <input
                id="wellness-date"
                type="date"
                min={today}
                value={form.date}
                aria-invalid={Boolean(errors.date)}
                onChange={(e) => set("date", e.target.value)}
                className="field"
              />
              {errors.date && <p className={errCls}>{errors.date}</p>}
            </div>
            <div>
              <label htmlFor="wellness-guests" className={labelCls}>
                Guests
              </label>
              <input
                id="wellness-guests"
                type="number"
                min={1}
                max={20}
                inputMode="numeric"
                value={form.guests}
                aria-invalid={Boolean(errors.guests)}
                onChange={(e) => set("guests", Number(e.target.value))}
                className="field"
              />
              {errors.guests && <p className={errCls}>{errors.guests}</p>}
            </div>
          </div>

          <fieldset>
            <legend className={labelCls}>Preferred time of day</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {wellnessTimeOptions.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={form.timeOfDay === t}
                  onClick={() => set("timeOfDay", t)}
                  className={cx(
                    "min-h-11 cursor-pointer border px-4 text-sm transition-colors",
                    form.timeOfDay === t
                      ? "border-ocean bg-ocean text-ivory"
                      : "border-ocean/25 text-ocean hover:border-ocean",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="wellness-message" className={labelCls}>
              Message <span className="normal-case tracking-normal text-ocean/45">(optional)</span>
            </label>
            <textarea
              id="wellness-message"
              rows={3}
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
              className="field resize-none"
              placeholder="Anything you would like us to know"
            />
          </div>

          <button
            type="submit"
            className="btn-fill btn-fill-dark flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 bg-ocean text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ivory"
          >
            Review Enquiry
            <ArrowRight className="btn-arrow h-4 w-4" strokeWidth={1.5} aria-hidden />
          </button>

          {preview && (
            <div className="border border-[#d7d5c9] bg-ivory p-5">
              <p className="label-caps mb-3 text-ocean/60">Enquiry preview</p>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ocean">
                {preview}
              </pre>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={copyPreview}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-ocean/30 px-5 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ocean transition-colors hover:bg-ocean hover:text-ivory"
                >
                  {copied ? (
                    <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  )}
                  {copied ? "Copied" : "Copy enquiry"}
                </button>
                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(preview)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 bg-ocean px-5 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ivory"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                    Open WhatsApp
                  </a>
                )}
              </div>
              {!whatsappNumber && (
                <p className="mt-4 text-xs leading-relaxed text-ocean/55">
                  {siteConfig.isDemo
                    ? "Online sending is not configured for this demonstration yet — copy the enquiry to share it with the property."
                    : "Nothing was sent. Copy the enquiry and share it with the property directly."}
                  </p>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
