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
  hero: {
    /** Seconds per slide when autoplay is running. */
    autoplaySeconds: 10,
  },
} as const;
