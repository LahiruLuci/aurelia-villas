import { siteConfig } from "@/config/site";
import { villas } from "@/data/villas";
import type { ReservationErrors, ReservationInquiry } from "@/types/booking";

/** Today's date (YYYY-MM-DD) at the property, in Sri Lanka time. */
export function todayInColombo(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function validateInquiry(
  inquiry: ReservationInquiry,
): ReservationErrors {
  const errors: ReservationErrors = {};
  const today = todayInColombo();

  if (!inquiry.checkIn) errors.checkIn = "Please choose a check-in date.";
  else if (inquiry.checkIn < today)
    errors.checkIn = "Check-in cannot be in the past.";

  if (!inquiry.checkOut) errors.checkOut = "Please choose a check-out date.";
  else if (inquiry.checkIn && inquiry.checkOut <= inquiry.checkIn)
    errors.checkOut = "Check-out must be after check-in.";

  if (!Number.isInteger(inquiry.adults) || inquiry.adults < 1)
    errors.adults = "At least one adult is required.";
  else if (inquiry.adults > 12) errors.adults = "Please keep adults to 12 or fewer.";

  if (!Number.isInteger(inquiry.children) || inquiry.children < 0)
    errors.children = "Children cannot be negative.";
  else if (inquiry.children > 12)
    errors.children = "Please keep children to 12 or fewer.";

  return errors;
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

export function nightsBetween(checkIn: string, checkOut: string): number {
  const ms = Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`);
  return Number.isFinite(ms) ? Math.round(ms / 86_400_000) : 0;
}

/** Human-readable inquiry text for WhatsApp or copy/paste. */
export function buildInquiryMessage(inquiry: ReservationInquiry): string {
  const villa = villas.find((v) => v.id === inquiry.villaId);
  const nights = nightsBetween(inquiry.checkIn, inquiry.checkOut);
  const lines = [
    `Hello ${siteConfig.name}, I would like to request availability.`,
    "",
    `Check-in: ${prettyDate(inquiry.checkIn)}`,
    `Check-out: ${prettyDate(inquiry.checkOut)}${nights > 0 ? ` (${nights} night${nights === 1 ? "" : "s"})` : ""}`,
    `Guests: ${inquiry.adults} adult${inquiry.adults === 1 ? "" : "s"}${
      inquiry.children > 0
        ? `, ${inquiry.children} child${inquiry.children === 1 ? "" : "ren"}`
        : ""
    }`,
    `Preferred villa: ${villa ? villa.name : "No preference"}`,
  ];
  if (inquiry.message.trim()) lines.push("", inquiry.message.trim());
  return lines.join("\n");
}

/** wa.me link when a real number is configured; null otherwise. */
export function whatsappInquiryUrl(inquiry: ReservationInquiry): string | null {
  const number = siteConfig.contact.whatsappNumber.replace(/\D/g, "");
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(
    buildInquiryMessage(inquiry),
  )}`;
}
