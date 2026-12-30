"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, Copy, X } from "lucide-react";
import { arrivalPoints } from "@/data/locations";
import { siteConfig } from "@/config/site";
import { todayInColombo } from "@/lib/reservation";
import { unsplashLoader } from "@/lib/imageLoader";

interface Props {
  open: boolean;
  initialPickupId: string;
  onClose: () => void;
}

export function TransferEnquiry({ open, initialPickupId, onClose }: Props) {
  const [pickupId, setPickupId] = useState(initialPickupId);
  const [customPickup, setCustomPickup] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState("2");
  const [luggage, setLuggage] = useState("");
  const [flight, setFlight] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState("");
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(
        () => panelRef.current?.querySelector<HTMLElement>("select,input")?.focus(),
        60,
      );
    }
  }, [open, initialPickupId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const els = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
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
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pickupName =
    pickupId === "other"
      ? customPickup.trim()
      : (arrivalPoints.find((p) => p.id === pickupId)?.name ?? "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (pickupId === "other" && !customPickup.trim())
      errs.pickup = "Please tell us your pickup location.";
    if (!date) errs.date = "Please choose your arrival date.";
    else if (date < todayInColombo())
      errs.date = "Arrival date cannot be in the past.";
    if (!time) errs.time = "Please choose a preferred pickup time.";
    const g = Number(guests);
    if (!Number.isInteger(g) || g < 1 || g > 30)
      errs.guests = "Please enter 1 to 30 guests.";
    if (luggage && (!Number.isInteger(Number(luggage)) || Number(luggage) < 0))
      errs.luggage = "Luggage cannot be negative.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const lines = [
      `Hello ${siteConfig.brand},`,
      "",
      "I would like to enquire about arranging a private transfer.",
      "",
      `Pickup location: ${pickupName}`,
      `Arrival date: ${date}`,
      `Pickup time: ${time}`,
      `Guests: ${g}`,
    ];
    if (luggage) lines.push(`Luggage: ${luggage}`);
    if (flight.trim()) lines.push(`Flight number: ${flight.trim()}`);
    if (message.trim()) lines.push(`Additional notes: ${message.trim()}`);
    lines.push("", "Please let me know the available arrangements.", "", "Thank you.");
    setPreview(lines.join("\n"));
  };

  const whatsapp = siteConfig.contact.whatsappNumber.replace(/\D/g, "");
  const field =
    "w-full border-b border-ocean/25 bg-transparent py-2.5 text-[15px] text-ocean outline-none transition-colors focus:border-[#AE8952]";
  const label =
    "text-[10px] font-medium uppercase tracking-[0.22em] text-ocean/60";

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-[#091C1B]/60 backdrop-blur-[2px] sm:items-center"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Private transfer enquiry"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto bg-[#F8F5EF] text-ocean shadow-2xl max-sm:rounded-t-2xl sm:mx-4"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="relative h-36 sm:h-44">
          <Image
            loader={unsplashLoader}
            src="https://images.pexels.com/photos/35637889/pexels-photo-35637889.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600"
            alt="Coconut palms above the curved bay at Mirissa"
            fill
            sizes="(max-width: 640px) 100vw, 576px"
            className="object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transfer enquiry"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#091C1B]/55 text-ivory transition hover:bg-[#091C1B]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5BE94]"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <div className="px-6 py-7 sm:px-9">
          <p className={label}>Private Transfer</p>
          <h3 className="mt-2 font-display text-4xl font-light">
            A seamless <span className="italic text-[#536B5E]">arrival.</span>
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-[#56615A]">
            Share your arrival details and let us help you plan the journey to
            your private retreat.
          </p>

          {!preview ? (
            <form onSubmit={submit} noValidate className="mt-7 grid grid-cols-2 gap-x-5 gap-y-5">
              <div className="col-span-2">
                <label htmlFor="tr-pickup" className={label}>Pickup location</label>
                <select
                  id="tr-pickup"
                  value={pickupId}
                  onChange={(e) => setPickupId(e.target.value)}
                  className={field}
                >
                  {arrivalPoints.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                  <option value="other">Other</option>
                </select>
                {pickupId === "other" && (
                  <input
                    aria-label="Custom pickup location"
                    value={customPickup}
                    onChange={(e) => setCustomPickup(e.target.value)}
                    placeholder="Where shall we meet you?"
                    className={`${field} mt-2`}
                  />
                )}
                {errors.pickup && <p className="mt-1 text-xs text-red-800">{errors.pickup}</p>}
              </div>
              <div>
                <label htmlFor="tr-date" className={label}>Arrival date</label>
                <input id="tr-date" type="date" min={todayInColombo()} value={date}
                  onChange={(e) => setDate(e.target.value)} className={field} />
                {errors.date && <p className="mt-1 text-xs text-red-800">{errors.date}</p>}
              </div>
              <div>
                <label htmlFor="tr-time" className={label}>Preferred pickup time</label>
                <input id="tr-time" type="time" value={time}
                  onChange={(e) => setTime(e.target.value)} className={field} />
                {errors.time && <p className="mt-1 text-xs text-red-800">{errors.time}</p>}
              </div>
              <div>
                <label htmlFor="tr-guests" className={label}>Number of guests</label>
                <input id="tr-guests" type="number" min={1} max={30} inputMode="numeric"
                  value={guests} onChange={(e) => setGuests(e.target.value)} className={field} />
                {errors.guests && <p className="mt-1 text-xs text-red-800">{errors.guests}</p>}
              </div>
              <div>
                <label htmlFor="tr-luggage" className={label}>Luggage items (optional)</label>
                <input id="tr-luggage" type="number" min={0} inputMode="numeric"
                  value={luggage} onChange={(e) => setLuggage(e.target.value)} className={field} />
                {errors.luggage && <p className="mt-1 text-xs text-red-800">{errors.luggage}</p>}
              </div>
              <div className="col-span-2">
                <label htmlFor="tr-flight" className={label}>
                  Flight number {pickupId === "airport" ? "(helps us meet you)" : "(optional)"}
                </label>
                <input id="tr-flight" value={flight}
                  onChange={(e) => setFlight(e.target.value)} placeholder="e.g. UL 504" className={field} />
              </div>
              <div className="col-span-2">
                <label htmlFor="tr-message" className={label}>Additional message (optional)</label>
                <textarea id="tr-message" rows={3} value={message}
                  onChange={(e) => setMessage(e.target.value)} className={`${field} resize-none`} />
              </div>
              <button
                type="submit"
                className="col-span-2 mt-1 flex min-h-12 items-center justify-center bg-ocean px-6 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory transition hover:bg-[#1C3B37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AE8952]"
              >
                Review Enquiry
              </button>
              <p className="col-span-2 text-xs leading-relaxed text-ocean/55">
                This prepares an enquiry only — nothing is booked or confirmed
                until arrangements are agreed with you.
              </p>
            </form>
          ) : (
            <div className="mt-7">
              <p className={label}>Your enquiry</p>
              <pre className="mt-3 whitespace-pre-wrap border border-[#D5CEBD] bg-white/50 p-5 font-sans text-[14px] leading-relaxed text-ocean">
                {preview}
              </pre>
              <div className="mt-5 flex flex-wrap gap-3">
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(preview)}`}
                    target="_blank" rel="noreferrer"
                    className="flex min-h-12 items-center bg-ocean px-6 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory"
                  >
                    Send via WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(preview).catch(() => {});
                    setCopied(true);
                  }}
                  className="flex min-h-12 items-center gap-2 border border-ocean/30 px-6 text-[11px] font-medium uppercase tracking-[0.22em] text-ocean transition hover:border-ocean"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copied" : "Copy Message"}
                </button>
                <button
                  type="button"
                  onClick={() => setPreview("")}
                  className="flex min-h-12 items-center px-2 text-[11px] font-medium uppercase tracking-[0.22em] text-ocean/70 underline underline-offset-4"
                >
                  Edit details
                </button>
              </div>
              {!whatsapp && (
                <p className="mt-4 text-xs leading-relaxed text-ocean/55">
                  {siteConfig.isDemo
                    ? "Demonstration preview — copy the message to send it once a real contact number is configured."
                    : "Nothing was sent. Copy the enquiry and share it with the property directly."}
                  </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
