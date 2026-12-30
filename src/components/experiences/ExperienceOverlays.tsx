"use client";

import { useEffect, useRef, useState } from "react";
import { OverlayImage } from "@/components/ui/OverlayImage";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MessageCircle,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { experiences, type Experience } from "@/data/experiences";
import { unsplashLoader } from "@/lib/imageLoader";
import { todayInColombo } from "@/lib/reservation";
import { cx } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";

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

export function ExperienceDetails({
  experience,
  open,
  onClose,
  onEnquire,
  onNavigate,
}: {
  experience: Experience;
  open: boolean;
  onClose: () => void;
  onEnquire: (id: string) => void;
  onNavigate: (id: string) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  useOverlay(open, onClose, panelRef, closeRef);

  const idx = experiences.findIndex((e) => e.id === experience.id);
  const prev = experiences[(idx - 1 + experiences.length) % experiences.length];
  const next = experiences[(idx + 1) % experiences.length];

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cx("fixed inset-0 z-[70]", !open && "pointer-events-none")}
    >
      <button
        type="button"
        aria-label="Close experience details"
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
        aria-labelledby="experience-details-title"
        className={cx(
          "absolute inset-0 overflow-y-auto text-ivory shadow-2xl transition-all ease-out",
          reduced ? "duration-150" : "duration-700",
          open ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
        )}
        style={{
          backgroundColor: experience.accentColour,
          paddingBottom: "env(safe-area-inset-bottom)",
          transitionProperty: "opacity, transform, background-color",
        }}
      >
        <div className="grid min-h-full lg:grid-cols-[55%_45%]">
          <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10] lg:aspect-auto lg:min-h-full">
            <OverlayImage open={open}
              key={experience.id}
              loader={unsplashLoader}
              src={experience.desktopImage}
              alt={experience.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
              style={{ objectPosition: experience.imagePosition }}
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent lg:bg-gradient-to-r"
            />
          </div>

          <div className="relative flex flex-col px-6 py-10 sm:px-10 lg:justify-center lg:px-14 lg:py-16">
            <p className="label-caps text-gold-light">
              {experience.number} / {String(experiences.length).padStart(2, "0")}
              <span className="mx-3 text-ivory/40">·</span>
              {experience.category}
            </p>
            <h3
              id="experience-details-title"
              className="font-display mt-5 text-[clamp(2.4rem,6vw,4.4rem)] font-light leading-[1.02]"
            >
              {experience.title}
            </h3>
            <p className="label-caps mt-4 text-ivory/70">
              {experience.location}
            </p>
            <p className="mt-6 max-w-[32rem] text-[0.98rem] leading-[1.8] text-ivory/85">
              {experience.description}
            </p>

            <ul className="mt-8 grid max-w-[32rem] grid-cols-1 gap-x-8 sm:grid-cols-2">
              {experience.highlights.map((h) => (
                <li
                  key={h}
                  className="flex items-baseline gap-3 border-t border-ivory/20 py-3 text-sm text-ivory/85"
                >
                  <span aria-hidden className="h-px w-4 shrink-0 translate-y-[-3px] bg-gold-light" />
                  {h}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onEnquire(experience.id)}
                className="btn-fill group inline-flex min-h-[3.25rem] cursor-pointer items-center gap-3 border border-ivory/70 px-7 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:text-ocean"
              >
                Enquire About This Experience
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </button>
            </div>

            <div className="mt-12 flex items-center justify-between border-t border-ivory/20 pt-6">
              <button
                type="button"
                onClick={() => onNavigate(prev.id)}
                aria-label={`Previous experience: ${prev.title}`}
                className="group inline-flex min-h-11 cursor-pointer items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-ivory/75 transition-colors hover:text-ivory"
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" strokeWidth={1.5} aria-hidden />
                {prev.title}
              </button>
              <button
                type="button"
                onClick={() => onNavigate(next.id)}
                aria-label={`Next experience: ${next.title}`}
                className="group inline-flex min-h-11 cursor-pointer items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-ivory/75 transition-colors hover:text-ivory"
              >
                {next.title}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={1.5} aria-hidden />
              </button>
            </div>
          </div>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center bg-ivory/90 text-ocean transition-colors hover:bg-ivory lg:right-6 lg:top-6"
          style={{ marginTop: "env(safe-area-inset-top)" }}
        >
          <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
        </button>
      </div>
    </div>
  );
}

interface EnquiryForm {
  selected: string[];
  date: string;
  guests: string;
  interests: string;
  message: string;
}

export function ExperienceEnquiry({
  open,
  initialId,
  onClose,
}: {
  open: boolean;
  initialId: string;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  useOverlay(open, onClose, panelRef, closeRef);

  const [form, setForm] = useState<EnquiryForm>({
    selected: [],
    date: "",
    guests: "2",
    interests: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const [copied, setCopied] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      setToday(todayInColombo());
      setError("");
      setPreview("");
      setCopied(false);
      if (initialId) {
        setForm((f) =>
          f.selected.includes(initialId)
            ? f
            : { ...f, selected: [...f.selected, initialId] },
        );
      }
    }, 0);
    return () => clearTimeout(t);
  }, [open, initialId]);

  const toggle = (id: string) =>
    setForm((f) => ({
      ...f,
      selected: f.selected.includes(id)
        ? f.selected.filter((s) => s !== id)
        : [...f.selected, id],
    }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const guests = Number(form.guests);
    if (!form.selected.length)
      return setError("Please choose at least one experience.");
    if (!form.date) return setError("Please choose a preferred date.");
    if (form.date < todayInColombo())
      return setError("Please choose a date from today onwards.");
    if (!Number.isInteger(guests) || guests < 1 || guests > 30)
      return setError("Please enter between 1 and 30 guests.");
    setError("");
    const names = experiences
      .filter((x) => form.selected.includes(x.id))
      .map((x) => x.enquiryValue);
    const lines = [
      `Hello ${siteConfig.brand}, I would love to plan an island experience.`,
      "",
      `Experiences: ${names.join("; ")}`,
      `Preferred date: ${form.date}`,
      `Guests: ${guests}`,
    ];
    if (form.interests.trim()) lines.push(`Interests: ${form.interests.trim()}`);
    if (form.message.trim()) lines.push(`Message: ${form.message.trim()}`);
    lines.push("", "Please let me know what may be possible. Thank you.");
    setPreview(lines.join("\n"));
    setCopied(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(preview);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const whatsappNumber = siteConfig.contact.whatsappNumber.replace(/\D/g, "");
  const inputCls =
    "w-full border border-ocean/25 bg-pearl px-4 py-3 text-[0.95rem] text-ocean outline-none transition-colors focus:border-ocean";
  const labelCls = "label-caps block text-ocean/70";

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cx("fixed inset-0 z-[70]", !open && "pointer-events-none")}
    >
      <button
        type="button"
        aria-label="Close experience enquiry"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={cx(
          "backdrop-fade absolute inset-0 cursor-pointer bg-overlay/55 backdrop-blur-[2px]",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="experience-enquiry-title"
        className={cx(
          "absolute inset-x-0 bottom-0 max-h-[94dvh] overflow-y-auto bg-[#F5F2EB] text-ocean shadow-2xl",
          "sm:inset-x-auto sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:w-[min(33rem,94vw)]",
          reduced ? "transition-opacity duration-150" : "panel-slide",
          open
            ? "translate-y-0 opacity-100 sm:translate-x-0"
            : "translate-y-full opacity-0 sm:translate-x-full sm:translate-y-0",
        )}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="px-6 py-8 sm:px-10 sm:py-12">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="label-caps text-gold-deep">Your Island Journey</p>
              <h3
                id="experience-enquiry-title"
                className="font-display mt-3 text-4xl font-light leading-tight"
              >
                Plan my <span className="italic text-moss">experience</span>
              </h3>
              <p className="mt-3 max-w-[26rem] text-sm leading-relaxed text-body-green">
                Tell us what you would love to explore. This is an enquiry
                only — nothing is booked or confirmed yet.
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-ocean/20 text-ocean transition-colors hover:bg-ocean hover:text-ivory"
            >
              <X className="h-5 w-5" strokeWidth={1.25} aria-hidden />
            </button>
          </div>

          <form onSubmit={submit} className="mt-8 space-y-6" noValidate>
            <fieldset>
              <legend className={labelCls}>Preferred experiences</legend>
              <div className="mt-3 space-y-1">
                {experiences.map((x) => {
                  const active = form.selected.includes(x.id);
                  return (
                    <button
                      key={x.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggle(x.id)}
                      className={cx(
                        "flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 border-b border-ocean/15 px-1 py-2 text-left transition-colors",
                        active ? "text-ocean" : "text-ocean/75 hover:text-ocean",
                      )}
                    >
                      <span>
                        <span className="font-display text-xl">{x.title}</span>
                        <span className="label-caps ml-3 text-ocean/50">
                          {x.location}
                        </span>
                      </span>
                      <span
                        aria-hidden
                        className={cx(
                          "flex h-6 w-6 shrink-0 items-center justify-center border transition-colors",
                          active
                            ? "border-ocean bg-ocean text-ivory"
                            : "border-ocean/30 text-transparent",
                        )}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="exp-date" className={labelCls}>
                  Preferred date
                </label>
                <input
                  id="exp-date"
                  type="date"
                  min={today || undefined}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className={cx(inputCls, "mt-2")}
                />
              </div>
              <div>
                <label htmlFor="exp-guests" className={labelCls}>
                  Guests
                </label>
                <input
                  id="exp-guests"
                  type="number"
                  min={1}
                  max={30}
                  inputMode="numeric"
                  value={form.guests}
                  onChange={(e) =>
                    setForm({ ...form, guests: e.target.value })
                  }
                  className={cx(inputCls, "mt-2")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="exp-interests" className={labelCls}>
                Additional interests <span className="normal-case tracking-normal text-ocean/45">(optional)</span>
              </label>
              <input
                id="exp-interests"
                type="text"
                value={form.interests}
                onChange={(e) =>
                  setForm({ ...form, interests: e.target.value })
                }
                placeholder="Photography, slow mornings, wildlife…"
                className={cx(inputCls, "mt-2")}
              />
            </div>
            <div>
              <label htmlFor="exp-message" className={labelCls}>
                Message <span className="normal-case tracking-normal text-ocean/45">(optional)</span>
              </label>
              <textarea
                id="exp-message"
                rows={3}
                value={form.message}
                onChange={(e) =>
                  setForm({ ...form, message: e.target.value })
                }
                className={cx(inputCls, "mt-2 resize-none")}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-[#8a3b2e]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-fill group flex min-h-[3.5rem] w-full cursor-pointer items-center justify-center gap-3 bg-ocean px-7 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:text-ocean"
            >
              Review My Enquiry
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={1.5} aria-hidden />
            </button>
          </form>

          {preview && (
            <div className="mt-8 border border-ocean/20 bg-pearl p-5">
              <p className="label-caps text-gold-deep">Your enquiry</p>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-ocean/85">
                {preview}
              </pre>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-ocean px-5 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ocean transition-colors hover:bg-ocean hover:text-ivory"
                >
                  {copied ? (
                    <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  )}
                  {copied ? "Copied" : "Copy Enquiry"}
                </button>
                {whatsappNumber ? (
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(preview)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 bg-ocean px-5 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ivory"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                    Open WhatsApp
                  </a>
                ) : (
                  <p className="self-center text-xs leading-relaxed text-body-green">
                    {siteConfig.isDemo
                    ? "WhatsApp is not configured for this demo yet — copy the enquiry to send it your way."
                    : "Nothing was sent. Copy the enquiry and share it with the property directly."}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
