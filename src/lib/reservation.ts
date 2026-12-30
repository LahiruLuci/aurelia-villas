import { siteConfig } from "@/config/site";
import { villas } from "@/data/villas";
import type { ReservationErrors, ReservationInquiry } from "@/types/booking";

/** Today's date (YYYY-MM-DD) at the property, in Sri Lanka time. */
export function todayInColombo(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: siteConfig.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/* Calendar-date-safe helpers: all math on YYYY-MM-DD strings via UTC,
   so client timezone, month/year boundaries and leap years are exact. */
export function parseISODate(
  iso: string,
): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  )
    return null;
  return { y, m, d };
}

export function toISODate(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function addDaysISO(iso: string, days: number): string {
  const p = parseISODate(iso);
  if (!p) return iso;
  const date = new Date(Date.UTC(p.y, p.m - 1, p.d + days));
  return toISODate(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
  );
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = parseISODate(checkIn);
  const b = parseISODate(checkOut);
  if (!a || !b) return 0;
  const ms = Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d);
  return Math.round(ms / 86_400_000);
}

export function formatDateLong(iso: string): string {
  const p = parseISODate(iso);
  if (!p) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(p.y, p.m - 1, p.d)));
}

export function formatDateShort(iso: string): string {
  const p = parseISODate(iso);
  if (!p) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(p.y, p.m - 1, p.d)));
}

export function plural(
  count: number,
  singular: string,
  pluralForm?: string,
): string {
  return `${count} ${count === 1 ? singular : (pluralForm ?? `${singular}s`)}`;
}

/** Capacity message when the chosen villa cannot sleep the party, else null. */
export function capacityIssue(inquiry: ReservationInquiry): string | null {
  const villa = villas.find((v) => v.id === inquiry.villaId);
  if (!villa) return null;
  const guests = inquiry.adults + inquiry.children;
  if (guests <= villa.guestCapacity) return null;
  return `${villa.name} accommodates up to ${villa.guestCapacity} guest${villa.guestCapacity === 1 ? "" : "s"}. Choose another villa or adjust your guest count.`;
}

export function validateInquiry(
  inquiry: ReservationInquiry,
): ReservationErrors {
  const errors: ReservationErrors = {};
  const today = todayInColombo();

  if (!inquiry.checkIn) errors.checkIn = "Please choose a check-in date.";
  else if (!parseISODate(inquiry.checkIn))
    errors.checkIn = "Please choose a valid check-in date.";
  else if (inquiry.checkIn < today)
    errors.checkIn = "Check-in cannot be in the past.";

  if (!inquiry.checkOut) errors.checkOut = "Please choose a check-out date.";
  else if (!parseISODate(inquiry.checkOut))
    errors.checkOut = "Please choose a valid check-out date.";
  else if (inquiry.checkIn && inquiry.checkOut <= inquiry.checkIn)
    errors.checkOut = "Check-out must be after check-in.";

  if (!Number.isInteger(inquiry.adults) || inquiry.adults < 1)
    errors.adults = "At least one adult is required.";
  else if (inquiry.adults > 12)
    errors.adults = "Please keep adults to 12 or fewer.";

  if (!Number.isInteger(inquiry.children) || inquiry.children < 0)
    errors.children = "Children cannot be negative.";
  else if (inquiry.children > 12)
    errors.children = "Please keep children to 12 or fewer.";

  const capacity = capacityIssue(inquiry);
  if (capacity) errors.villaId = capacity;

  return errors;
}

/** Elegant stay summary, or null until both dates are valid. */
export function staySummary(
  inquiry: ReservationInquiry,
): { range: string; detail: string } | null {
  const nights = nightsBetween(inquiry.checkIn, inquiry.checkOut);
  if (!inquiry.checkIn || !inquiry.checkOut || nights < 1) return null;
  const villa = villas.find((v) => v.id === inquiry.villaId);
  const guests = [
    plural(inquiry.adults, "Adult"),
    ...(inquiry.children > 0
      ? [plural(inquiry.children, "Child", "Children")]
      : []),
  ].join(" · ");
  return {
    range: `${formatDateShort(inquiry.checkIn)} – ${formatDateShort(inquiry.checkOut)}`,
    detail: `${plural(nights, "Night")} · ${guests} · ${villa ? villa.name : "Any Villa"}`,
  };
}

/** Human-readable inquiry text for WhatsApp or copy/paste. */
export function buildInquiryMessage(inquiry: ReservationInquiry): string {
  const villa = villas.find((v) => v.id === inquiry.villaId);
  const nights = nightsBetween(inquiry.checkIn, inquiry.checkOut);
  const lines = [
    `Hello ${siteConfig.brand},`,
    "",
    `I would like to enquire about a stay at ${siteConfig.fullName}.`,
    "",
    `Check-in: ${formatDateLong(inquiry.checkIn)}`,
    `Check-out: ${formatDateLong(inquiry.checkOut)}`,
    `Number of nights: ${nights}`,
    `Adults: ${inquiry.adults}`,
    `Children: ${inquiry.children}`,
    `Preferred villa: ${villa ? villa.name : "Any Villa — please recommend a suitable villa"}`,
  ];
  if (inquiry.message.trim())
    lines.push("", "Additional requests:", inquiry.message.trim());
  lines.push(
    "",
    "Could you please confirm availability and the applicable rates?",
    "",
    "Thank you.",
  );
  return lines.join("\n");
}

/** wa.me link when a real number is configured; null otherwise. */
export function whatsappInquiryUrl(
  inquiry: ReservationInquiry,
): string | null {
  const number = siteConfig.contact.whatsappNumber.replace(/\D/g, "");
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(
    buildInquiryMessage(inquiry),
  )}`;
}
