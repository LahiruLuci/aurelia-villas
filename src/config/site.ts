/**
 * Central brand configuration.
 * To customise this template for another hotel, start here, then edit
 * src/data/heroSlides.ts, src/data/testimonials.ts and src/data/villas.ts.
 */
export const siteConfig = {
  name: "AURELIA",
  subtitle: "PRIVATE OCEAN VILLAS",
  location: "Southern Coast, Sri Lanka",
  title: "Aurelia Private Ocean Villas | Luxury Villas in Sri Lanka",
  description:
    "Discover Aurelia, a private collection of luxury oceanfront villas on Sri Lanka's southern coast, with infinity pools, tropical surroundings and peaceful coastal living.",
  /** Fictional demonstration brand — keep noindex until real details exist. */
  isDemo: true,
  demoNote:
    "Aurelia is a fictional demonstration brand. Guest reflections shown are sample reviews.",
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
    locationLabel: "SOUTHERN COAST · SRI LANKA",
    disclosure:
      "Aurelia is a fictional hospitality concept created for demonstration purposes. Property details, guest reflections and experiences are illustrative.",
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
} as const;
