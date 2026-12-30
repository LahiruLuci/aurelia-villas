import { siteConfig, sections } from "@/config/site";
/** Anchor percentages refer to the entire 3:2 source photograph. */
export type PropertyHotspot = {
  id: string;
  number: string;
  /** Short name for the mobile selector, e.g. "Pool". */
  shortTitle: string;
  title: string;
  category: string;
  description: string;
  x: number;
  y: number;
  /** Which side the desktop information panel sits on. */
  panelSide: "left" | "right";
  /** Optional action wired by the section (e.g. open the villa preview). */
  action?: "villas";
  actionLabel?: string;
};

export const discoveryContent = {
  label: `THE ${siteConfig.name} EXPERIENCE`,
  headingLineOne: "A little closer",
  headingLineTwo: "to paradise.",
  description:
    `Tucked between swaying coconut palms and the endless blue of the Indian Ocean, ${siteConfig.brand} is a private retreat on Sri Lanka\u2019s southern coast. A place to slow down, reconnect and rediscover the simple pleasure of being away.`,
  actionLabel: "Discover the Property",
  closingLine: "Your own rhythm, by the ocean.",
  closingActionLabel: "Explore Our Villas",
  mobileHint: "Tap to explore",
} as const;

export const propertyPhoto = {
  src: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2560&auto=format&fit=crop",
  alt: "Warm timber private villa with a curved infinity pool, sun loungers and a coconut palm, the Indian Ocean just beyond the terrace",
} as const;

export const propertyHotspots: PropertyHotspot[] = [
  {
    id: "pool",
    number: "01",
    shortTitle: "Pool",
    title: "The Pool",
    category: "Water",
    description:
      "Take a morning swim, then linger by the curved edge of the pool in the afternoon shade.",
    x: 29,
    y: 80,
    panelSide: "right",
  },
  {
    id: "private-villas",
    number: "02",
    shortTitle: "Villas",
    title: "Private Villas",
    category: "Stay",
    description:
      "Step from the timber veranda into a quiet room just a few paces from the water.",
    x: 58,
    y: 45,
    panelSide: "left",
    action: sections.villas ? "villas" : undefined,
    actionLabel: "Explore Our Villas",
  },
  {
    id: "terrace",
    number: "03",
    shortTitle: "Terrace",
    title: "Pool Terrace",
    category: "Relax",
    description:
      "Settle into a lounger with a book and watch the evening light move across the water.",
    x: 69,
    y: 70,
    panelSide: "left",
  },
];
