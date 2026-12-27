export interface HeroImage {
  /** Desktop / landscape source. */
  src: string;
  /** Art-directed portrait crop for mobile. */
  mobileSrc: string;
  alt: string;
  /** CSS object-position for the desktop crop. */
  position: string;
  /** CSS object-position for the mobile crop. */
  mobilePosition: string;
  /** Per-photograph overlay strength (0–1) for the left gradient. */
  overlay: number;
}

export interface HeroSlide {
  id: string;
  location: string;
  headlineLineOne: string;
  headlineLineTwo: string;
  description: string;
  cta: string;
  image: HeroImage;
  testimonialIndex: number;
}

export interface Testimonial {
  quote: string;
  author: string;
  country: string;
}

export interface Villa {
  id: string;
  name: string;
  line: string;
  detail: string;
  image: string;
  imageAlt: string;
}
