import type { CSSProperties } from "react";

// Copy this repository per property. See CLIENT_SETUP.md for the content checklist.
const brand = "Aurelia";
const subtitle = "Private Ocean Villas";
const region = "Southern Coast";
const country = "Sri Lanka";
const location = `${region}, ${country}`;
const isDemo: boolean = true;

// Empty overrides inherit the existing palette from globals.css.
type Color = "ocean" | "forest" | "evergreen" | "ivory" | "pearl" | "gold" |
  "gold-light" | "gold-deep" | "sand" | "charcoal" | "stone" | "overlay" |
  "forest-deep" | "cinnamon" | "parchment" | "moss" | "body-green" | "divider";
type Palette = Partial<Record<Color, string>>;
const themes = {
  ocean: {},
  modern: { ocean: "#191919", evergreen: "#121212", ivory: "#faf9f6", gold: "#c3a366" },
  tropical: { ocean: "#084632", evergreen: "#092c21", ivory: "#fbf5e9", gold: "#dbba80" },
  mountain: { ocean: "#293a2f", evergreen: "#19261f", ivory: "#f4efe6", gold: "#c3a27f" },
  coastal: { ocean: "#142f50", evergreen: "#0b2039", ivory: "#fafbfc", gold: "#bdcbd8" },
} satisfies Record<string, Palette>;
const theme: keyof typeof themes = "ocean";
const colors: Palette = { ...themes[theme] };
export const themeStyle = Object.fromEntries(
  Object.entries(colors).map(([key, value]) => [`--${key}`, value]),
) as CSSProperties;

export const sections = {
  discovery: true,
  villas: true,
  day: true,
  dining: true,
  wellness: true,
  experiences: true,
  gallery: true,
  location: true,
  booking: true,
  testimonials: true,
};

export const siteConfig = {
  brand,
  verifiedReviews: false, // Only enable after replacing all sample testimonials.
  name: brand.toUpperCase(),
  subtitle: subtitle.toUpperCase(),
  fullName: `${brand} ${subtitle}`,
  region,
  location,
  locationLabel: `${region} · ${country}`,
  logo: "", // Optional local logo mark, e.g. /images/mark.svg
  map: {
    address: "",
    coordinates: undefined as { lat: number; lng: number } | undefined,
    googleMapsUrl: "",
    illustrativeRegion: { lat: 5.98, lng: 80.38 },
  },
  heading: `${brand} ${subtitle} on ${country}’s ${region}`,
  closingLine: "Your private escape on the southern coast of Sri Lanka is waiting.",
  arrivalCopy: "An island away from the ordinary, closer than you imagine. Let us guide you towards the quiet beauty of Sri Lanka’s southern coast.",
  demoUrl: "https://aurelia-villas-nine.vercel.app",
  demoTitle: `${brand} ${subtitle} | Sri Lanka Villa Demo`,
  demoDescription: "Explore a fictional villa retreat on Sri Lanka’s southern coast. Browse oceanfront villas, follow a day from dawn to dusk and preview a stay enquiry.",
  title: `${brand} ${subtitle} | Luxury Villas in Sri Lanka`,
  description:
    "Discover Aurelia, a private collection of luxury oceanfront villas on Sri Lanka's southern coast, with infinity pools, tropical surroundings and peaceful coastal living.",
  /** Fictional demonstration brand — keep noindex until real details exist. */
  isDemo,
  demoNote:
    `${brand} is a fictional demonstration brand. Guest reflections shown are sample reviews.`,
  contact: {
    /** Display only when a real property provides these. */
    email: "",
    phoneDisplay: "",
    /**
     * WhatsApp number in international format, digits only (e.g. "94771234567").
     * Leave empty to show an inquiry preview with a copy option instead.
     * Never put a random real business number here.
     */
    whatsappNumber: "",
  },
  social: {
    instagram: "",
    facebook: "",
  },
  /** Property-local timezone for all date validation. */
  timezone: "Asia/Colombo",
  /** Phase 10 closing invitation photograph (Unsplash CDN, see ASSETS.md). */
  closing: {
    image:
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=2400&h=1350&auto=format&fit=crop",
    mobileImage:
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=1080&h=1350&auto=format&fit=crop",
    alt: "Infinity pool and cabanas at blue hour, palms silhouetted above a calm ocean horizon",
  },
  footer: {
    statement:
      "A private collection of oceanfront villas, shaped by the quiet beauty of Sri Lanka’s southern coast.",
    locationLabel: `${region} · ${country}`.toUpperCase(),
    disclosure:
      `${brand} is a fictional hospitality concept created for demonstration purposes. Property details, guest reflections and experiences are illustrative.`,
    /** Only rendered when real pages exist — never dead links. */
    privacyUrl: "",
    termsUrl: "",
    /** Optional developer credit, hidden until configured. */
    developerCredit: "",
  },
  hero: {
    /** Seconds per slide when autoplay is running. */
    autoplaySeconds: 10,
  },
};
