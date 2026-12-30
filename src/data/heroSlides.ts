import { siteConfig } from "@/config/site";
import type { HeroSlide } from "@/types/hero";

/**
 * Hero photography is served from the Unsplash CDN (see ASSETS.md for
 * sources and licence). Swap these URLs — or point them at local files in
 * public/images/hero — to rebrand for another property.
 */
const unsplash = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}${
    h ? `&h=${h}` : ""
  }&auto=format&fit=crop`;

export const heroSlides: HeroSlide[] = [
  {
    id: "oceanfront-arrival",
    location: siteConfig.locationLabel.toUpperCase(),
    headlineLineOne: "Where the ocean",
    headlineLineTwo: "meets silence.",
    description:
      "Discover a private collection of oceanfront villas, where slow mornings, endless horizons and the warmth of Sri Lankan hospitality come together.",
    cta: "Explore Our Villas",
    image: {
      src: unsplash("1540541338287-41700207dee6", 2400),
      mobileSrc: unsplash("1540541338287-41700207dee6", 1080, 1620),
      alt: `Infinity pool and coconut palms above the Indian Ocean at ${siteConfig.brand}`,
      position: "center 42%",
      mobilePosition: "68% 40%",
      overlay: 0.52,
    },
    testimonialIndex: 0,
  },
  {
    id: "private-sanctuary",
    location: siteConfig.subtitle,
    headlineLineOne: "A world of",
    headlineLineTwo: "your own.",
    description:
      "Wake to the gentle rhythm of the coast, surrounded by natural textures, open spaces and the quiet comfort of complete privacy.",
    cta: "Discover Your Villa",
    image: {
      src: unsplash("1582719478250-c89cae4dc85b", 2400),
      mobileSrc: unsplash("1582719478250-c89cae4dc85b", 1080, 1620),
      alt: "Villa bedroom with white linen, warm wood and morning light through open curtains",
      position: "center 45%",
      mobilePosition: "38% 45%",
      overlay: 0.58,
    },
    testimonialIndex: 1,
  },
  {
    id: "golden-evening",
    location: `THE ${siteConfig.name} EXPERIENCE`,
    headlineLineOne: "Stay a little",
    headlineLineTwo: "longer.",
    description:
      "From golden evenings by the infinity pool to intimate dining beneath the stars, discover the beauty of taking your time.",
    cta: "Explore the Experience",
    image: {
      src: unsplash("1561501900-3701fa6a0864", 2400),
      mobileSrc: unsplash("1561501900-3701fa6a0864", 1080, 1620),
      alt: "Infinity pool and villa terrace glowing in golden evening light beside the ocean",
      position: "center 48%",
      mobilePosition: "62% 48%",
      overlay: 0.5,
    },
    testimonialIndex: 2,
  },
];

/** Secondary photograph for the full-screen menu (desktop). */
export const menuImage = {
  src: unsplash("1584132967334-10e028bd69f7", 1400, 1800),
  alt: "Shaded infinity pool deck with tropical trees overlooking the ocean",
};
