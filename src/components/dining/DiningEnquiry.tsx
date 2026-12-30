"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, MessageCircle, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { diningEnquiryOptions } from "@/data/dining";
import { todayInColombo } from "@/lib/reservation";
import { cx } from "@/lib/utils";

interface EnquiryForm {
  date: string;
  guests: number;
  experienceId: string;
  dietary: string;
  occasion: string;
  message: string;
}

type EnquiryErrors = Partial<Record<"date" | "guests" | "experienceId", string>>;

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
  const experience =
    diningEnquiryOptions.find((o) => o.id === form.experienceId)?.label ??
    "Dining";
  const lines = [
    `Hello ${siteConfig.name}, I would like to enquire about dining.`,
    "",
    `Experience: ${experience}`,
    `Preferred date: ${prettyDate(form.date)}`,
    `Guests: ${form.guests}`,
  ];
  if (form.dietary.trim()) lines.push(`Dietary requirements: ${form.dietary.trim()}`);
  if (form.occasion.trim()) lines.push(`Special occasion: ${form.occasion.trim()}`);
  if (form.message.trim()) lines.push("", form.message.trim());
  return lines.join("\n");
}

/**
 * Phase 05 — private dining enquiry. Reuses the reservation panel pattern:
 * validate, show a reviewable preview, then copy or (only when a real
 * WhatsApp number is configured) open WhatsApp. Nothing is auto-sent and
 * no availability is claimed.
 */
export function DiningEnquiry({
  open,
  initialExperienceId,
  onClose,
}: {
  open: boolean;
  initialExperienceId: string;
  onClose: () => void;
}) {
  const [form, setForm] = useState<EnquiryForm>({
    date: "",
    guests: 2,
    experienceId: "private-candlelit-dinner",
    dietary: "",
    occasion: "",
    message: "",
  });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [prevOpen, setPrevOpen] = useState(false);
  if (open && !prevOpen) {
    setPrevOpen(true);
    setForm((f) => ({
      ...f,
      experienceId: initialExperienceId || f.experienceId,
    }));
    setPreview(null);
    setCopied(false);
    setErrors({});
  } else if (!open && prevOpen) {
    setPrevOpen(false);
  }

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [today, setToday] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setToday(todayInColombo()), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(
      () => closeRef.current?.focus({ preventScroll: true }),
      450,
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
  }, [open, onClose]);

  const set = <K extends keyof EnquiryForm>(key: K, value: EnquiryForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setPreview(null);
    setCopied(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: EnquiryErrors = {};
    const todayIso = todayInColombo();
    if (!form.date) errs.date = "Please choose a preferred date.";
    else if (form.date < todayIso) errs.date = "The date cannot be in the past.";
    if (!Number.isInteger(form.guests) || form.guests < 1)
      errs.guests = "At least one guest is required.";
    else if (form.guests > 20) errs.guests = "Please keep guests to 20 or fewer.";
    if (!form.experienceId) errs.experienceId = "Please choose an experience.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      setPreview(null);
      return;
    }
    setPreview(buildMessage(form));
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
    <div
      aria-hidden={!open}
      inert={!open}
      className={cx("fixed inset-0 z-[70]", !open && "pointer-events-none")}
    >
      <button
        type="button"
        aria-label="Close dining enquiry"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={cx(
          "backdrop-fade absolute inset-0 cursor-pointer bg-overlay/60 backdrop-blur-[2px]",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dining-enquiry-title"
        className={cx(
          "panel-slide absolute inset-x-0 bottom-0 max-h-[94dvh] overflow-y-auto bg-ivory text-ocean shadow-2xl",
          "sm:inset-x-auto sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:w-[min(30rem,92vw)]",
          open
            ? "translate-y-0 sm:translate-x-0"
            : "translate-y-full sm:translate-x-full sm:translate-y-0",
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-start justify-between px-6 pb-2 pt-7 sm:px-9 sm:pt-9">
          <div>
            <p className="label-caps mb-3 flex items-center gap-3 text-gold-deep">
              <span className="h-px w-8 bg-gold-deep" aria-hidden />
              The Art of Dining
            </p>
            <h3
              id="dining-enquiry-title"
              className="font-display text-4xl font-light leading-tight"
            >
              Enquire About <span className="italic">Dining</span>
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ocean/70">
              Share your preferred date and we will prepare your enquiry.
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
            <label htmlFor="dining-experience" className={labelCls}>
              Dining experience
            </label>
            <select
              id="dining-experience"
              value={form.experienceId}
              aria-invalid={Boolean(errors.experienceId)}
              onChange={(e) => set("experienceId", e.target.value)}
              className="field cursor-pointer"
            >
              {diningEnquiryOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            {errors.experienceId && <p className={errCls}>{errors.experienceId}</p>}
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label htmlFor="dining-date" className={labelCls}>
                Preferred date
              </label>
              <input
                id="dining-date"
                type="date"
                min={today}
                value={form.date}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? "dining-date-error" : undefined}
                onChange={(e) => set("date", e.target.value)}
                className="field"
              />
              {errors.date && (
                <p id="dining-date-error" className={errCls}>
                  {errors.date}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="dining-guests" className={labelCls}>
                Guests
              </label>
              <input
                id="dining-guests"
                type="number"
                inputMode="numeric"
                min={1}
                max={20}
                value={form.guests}
                aria-invalid={Boolean(errors.guests)}
                aria-describedby={errors.guests ? "dining-guests-error" : undefined}
                onChange={(e) => set("guests", Number(e.target.value))}
                className="field"
              />
              {errors.guests && (
                <p id="dining-guests-error" className={errCls}>
                  {errors.guests}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="dining-dietary" className={labelCls}>
              Dietary requirements <span className="normal-case tracking-normal text-ocean/45">(optional)</span>
            </label>
            <input
              id="dining-dietary"
              type="text"
              value={form.dietary}
              onChange={(e) => set("dietary", e.target.value)}
              className="field"
              placeholder="Vegetarian, allergies, preferences…"
            />
          </div>

          <div>
            <label htmlFor="dining-occasion" className={labelCls}>
              Special occasion <span className="normal-case tracking-normal text-ocean/45">(optional)</span>
            </label>
            <input
              id="dining-occasion"
              type="text"
              value={form.occasion}
              onChange={(e) => set("occasion", e.target.value)}
              className="field"
              placeholder="Anniversary, honeymoon, birthday…"
            />
          </div>

          <div>
            <label htmlFor="dining-message" className={labelCls}>
              Additional message <span className="normal-case tracking-normal text-ocean/45">(optional)</span>
            </label>
            <textarea
              id="dining-message"
              rows={3}
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
              className="field resize-none"
              placeholder="Anything else we should know?"
            />
          </div>

          <button
            type="submit"
            className="btn-fill btn-fill-dark group flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-[2px] border border-ocean bg-ocean px-7 py-3 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory transition-colors duration-500"
          >
            Review Enquiry
          </button>

          {preview && (
            <div className="panel-item border border-ocean/15 bg-pearl p-5">
              <p className="label-caps !text-[0.6rem] text-gold-deep">
                Your enquiry preview
              </p>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-ocean/85">
                {preview}
              </pre>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={copyPreview}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-ocean/40 px-5 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ocean transition-colors hover:bg-ocean hover:text-ivory"
                >
                  {copied ? (
                    <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  )}
                  {copied ? "Copied" : "Copy Enquiry"}
                </button>
                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(preview)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 border border-ocean bg-ocean px-5 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-forest"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                    Send via WhatsApp
                  </a>
                )}
              </div>
              {!whatsappNumber && (
                <p className="mt-4 text-xs leading-relaxed text-ocean/55">
                  {siteConfig.isDemo
                    ? "Online sending is not connected for this demonstration yet — copy your enquiry and share it with the property directly."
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
