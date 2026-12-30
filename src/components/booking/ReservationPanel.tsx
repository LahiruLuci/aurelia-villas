"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, MessageCircle, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { villas } from "@/data/villas";
import {
  buildInquiryMessage,
  staySummary,
  todayInColombo,
  validateInquiry,
  whatsappInquiryUrl,
} from "@/lib/reservation";
import type { ReservationErrors, ReservationInquiry } from "@/types/booking";
import { PremiumButton } from "@/components/ui/PremiumButton";
import { cx } from "@/lib/utils";

/**
 * Reservation enquiry panel. Fully controlled: the inquiry state lives in
 * AureliaExperience and is shared with the final reservation bar and the
 * villa collection, so selections never diverge between surfaces.
 */
export function ReservationPanel({
  open,
  value: form,
  onChange,
  onClose,
}: {
  open: boolean;
  value: ReservationInquiry;
  onChange: (next: ReservationInquiry) => void;
  onClose: () => void;
}) {
  const [errors, setErrors] = useState<ReservationErrors>({});
  const [preview, setPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [prevOpen, setPrevOpen] = useState(false);
  if (open && !prevOpen) {
    setPrevOpen(true);
    setPreview(null);
    setCopied(false);
    setErrors({});
  } else if (!open && prevOpen) {
    setPrevOpen(false);
  }
  const summary = staySummary(form);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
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
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const set = <K extends keyof ReservationInquiry>(
    key: K,
    value: ReservationInquiry[K],
  ) => {
    onChange({ ...form, [key]: value });
    setErrors((e) => ({ ...e, [key]: undefined }));
    setPreview(null);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateInquiry(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setPreview(null);
      requestAnimationFrame(() => {
        panelRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }
    const url = whatsappInquiryUrl(form);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
    setPreview(buildInquiryMessage(form));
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

  const whatsappConfigured = Boolean(siteConfig.contact.whatsappNumber);
  // Computed after mount: reading the current time during prerender is
  // unstable under Cache Components, and the panel is closed initially.
  const [today, setToday] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setToday(todayInColombo()), 0);
    return () => clearTimeout(t);
  }, []);

  const labelCls = "label-caps !text-[0.62rem] text-ocean/70";
  const errCls = "mt-1.5 text-xs text-[#a44a3f]";

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cx("fixed inset-0 z-[60]", !open && "pointer-events-none")}
    >
      <button
        type="button"
        aria-label="Close reservation panel"
        tabIndex={-1}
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
        aria-labelledby="reservation-title"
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
              <span className="h-px w-8 bg-gold" aria-hidden />
              {siteConfig.location}
            </p>
            <h2
              id="reservation-title"
              className="font-display text-4xl font-light leading-tight"
            >
              Reserve <span className="italic">a Stay</span>
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ocean/70">
              Send us your preferred dates and we will confirm availability
              and rates with you. Nothing is booked or confirmed yet.
            </p>
            {summary && (
              <p className="mt-4 border-y border-ocean/10 py-3" aria-live="polite">
                <span className="font-display text-xl font-light">{summary.range}</span>
                <span className="mt-0.5 block text-[0.68rem] uppercase tracking-[0.16em] text-ocean/75">
                  {summary.detail}
                </span>
              </p>
            )}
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
          <div className="grid grid-cols-2 gap-3 [&>*]:min-w-0 sm:gap-5">
            <div>
              <label htmlFor="check-in" className={labelCls}>Check-in</label>
              <input
                id="check-in"
                type="date"
                required
                min={today}
                value={form.checkIn}
                aria-invalid={Boolean(errors.checkIn)}
                aria-describedby={errors.checkIn ? "check-in-error" : undefined}
                onChange={(e) => set("checkIn", e.target.value)}
                className="field"
              />
              {errors.checkIn && <p id="check-in-error" className={errCls}>{errors.checkIn}</p>}
            </div>
            <div>
              <label htmlFor="check-out" className={labelCls}>Check-out</label>
              <input
                id="check-out"
                type="date"
                required
                min={form.checkIn || today}
                value={form.checkOut}
                aria-invalid={Boolean(errors.checkOut)}
                aria-describedby={errors.checkOut ? "check-out-error" : undefined}
                onChange={(e) => set("checkOut", e.target.value)}
                className="field"
              />
              {errors.checkOut && <p id="check-out-error" className={errCls}>{errors.checkOut}</p>}
            </div>
            <div>
              <label htmlFor="adults" className={labelCls}>Adults</label>
              <input
                id="adults"
                aria-describedby={errors.adults ? "adults-error" : undefined}
                type="number"
                inputMode="numeric"
                min={1}
                max={12}
                value={form.adults}
                aria-invalid={Boolean(errors.adults)}
                onChange={(e) => set("adults", Number(e.target.value))}
                className="field"
              />
              {errors.adults && <p id="adults-error" className={errCls}>{errors.adults}</p>}
            </div>
            <div>
              <label htmlFor="children" className={labelCls}>Children</label>
              <input
                id="children"
                aria-describedby={errors.children ? "children-error" : undefined}
                type="number"
                inputMode="numeric"
                min={0}
                max={12}
                value={form.children}
                aria-invalid={Boolean(errors.children)}
                onChange={(e) => set("children", Number(e.target.value))}
                className="field"
              />
              {errors.children && <p id="children-error" className={errCls}>{errors.children}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="villa" className={labelCls}>Preferred villa</label>
            <select
              id="villa"
              aria-invalid={Boolean(errors.villaId)}
              aria-describedby={errors.villaId ? "villa-error" : undefined}
              value={form.villaId}
              onChange={(e) => set("villaId", e.target.value)}
              className="field cursor-pointer"
            >
              <option value="">Any Villa — recommend one for us</option>
              {villas.map((v) => (
                <option key={v.id} value={v.id}>{v.name} · up to {v.guestCapacity} guests</option>
              ))}
            </select>
            {errors.villaId && <p id="villa-error" className={errCls} role="alert">{errors.villaId}</p>}
          </div>

          <div>
            <label htmlFor="guest-message" className={labelCls}>
              Message <span className="normal-case tracking-normal text-ocean/75">(optional)</span>
            </label>
            <textarea
              id="guest-message"
              rows={3}
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
              placeholder="A honeymoon, a quiet corner, breakfast by the pool…"
              className="field resize-none placeholder:text-ocean/75"
            />
          </div>

          <PremiumButton type="submit" variant="solid" magnetic={false} className="w-full">
            Request Availability
          </PremiumButton>

          {preview && (
            <div className="border border-ocean/15 bg-pearl p-5" role="status">
              <p className="label-caps !text-[0.62rem] text-gold-deep">
                {whatsappConfigured ? "Inquiry opened in WhatsApp" : "Your inquiry preview"}
              </p>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-ocean/85">
                {preview}
              </pre>
              {!whatsappConfigured && (
                <>
                  <p className="mt-3 text-xs leading-relaxed text-ocean/75">
                    {siteConfig.isDemo
                    ? "This demonstration has no WhatsApp number configured yet, so nothing was sent. Copy the inquiry to share it manually."
                    : "Nothing was sent. Copy the enquiry and share it with the property directly."}
                  </p>
                  <button
                    type="button"
                    onClick={copyPreview}
                    className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 border border-ocean/40 px-5 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-ocean transition-colors hover:bg-ocean hover:text-ivory"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                    ) : (
                      <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                    )}
                    {copied ? "Copied" : "Copy inquiry"}
                  </button>
                </>
              )}
              {whatsappConfigured && (
                <p className="mt-3 flex items-center gap-2 text-xs text-ocean/75">
                  <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  Press send in WhatsApp to deliver your inquiry.
                </p>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
