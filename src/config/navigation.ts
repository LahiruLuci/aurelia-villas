import { sections, siteConfig } from "@/config/site";

const { email, phoneDisplay, whatsappNumber } = siteConfig.contact;
export const hasContact = Boolean(email || phoneDisplay || whatsappNumber);

export type NavAction = (typeof destinations)[number]["action"] | "home" | "contact" | "soon";

export interface NavItem {
  label: string;
  action: NavAction;
  /** Shown beside future destinations so nothing is a dead link. */
  note?: string;
}

// Retain existing anchors so shared links keep working.
const destinations = [
  { key: "discovery", action: "discover", label: "Discover" },
  { key: "villas", action: "villas", label: "Our Villas" },
  { key: "day", action: "a-day-at-aurelia", label: `A Day at ${siteConfig.brand}` },
  { key: "dining", action: "dining", label: "Dining" },
  { key: "wellness", action: "wellness", label: "Wellness" },
  { key: "experiences", action: "experiences", label: "Experiences" },
  { key: "gallery", action: "gallery", label: "Gallery" },
  { key: "location", action: "location", label: "Location" },
  { key: "booking", action: "reserve", label: "Plan Your Stay" },
] as const;

const enabled = destinations.filter(({ key }) => sections[key]);
export const firstSection = enabled[0]?.action ?? "contact";
export const explore = enabled.find(({ key }) => key === "villas")
  ?? enabled.find(({ key }) => key !== "discovery")
  ?? { action: "contact" as const, label: hasContact ? "Contact Us" : "More Information" };
export const navigation: NavItem[] = [
  { label: "Home", action: "home" },
  ...enabled.filter(({ key }) => key !== "booking" && key !== "discovery"),
  ...(hasContact ? [{ label: "Contact", action: "contact" } as const] : []),
];
