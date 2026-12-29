import { siteConfig } from "@/config/site";

const { email, phoneDisplay, whatsappNumber } = siteConfig.contact;
export const hasContact = Boolean(email || phoneDisplay || whatsappNumber);

export type NavAction = "a-day-at-aurelia" | "home" | "villas" | "dining" | "wellness" | "experiences" | "gallery" | "location" | "contact" | "reserve" | "soon";

export interface NavItem {
  label: string;
  action: NavAction;
  /** Shown beside future destinations so nothing is a dead link. */
  note?: string;
}

/**
 * Future homepage sections are configurable here. Until a section exists,
 * its item renders as a quiet "coming soon" entry — never a broken link.
 * When a section ships, change its action (or add an href) in this file.
 */
export const navigation: NavItem[] = [
  { label: "Home", action: "home" },
  { label: "Our Villas", action: "villas" },
  { label: "A Day at Aurelia", action: "a-day-at-aurelia" },
  { label: "Dining", action: "dining" },
  { label: "Wellness", action: "wellness" },
  { label: "Experiences", action: "experiences" },
  { label: "Gallery", action: "gallery" },
  { label: "Location", action: "location" },
  ...(hasContact ? [{ label: "Contact", action: "contact" } as const] : []),
];
