export type AmenityIcon =
  | "users"
  | "bed"
  | "waves"
  | "trees"
  | "sunset"
  | "wifi"
  | "bath"
  | "utensils"
  | "terrace";

export interface VillaAmenity {
  icon: AmenityIcon;
  label: string;
}

export interface VillaGalleryImage {
  src: string;
  alt: string;
  /** Generic demonstration caption: Exterior / Interior / Terrace / Detail. */
  caption: string;
}

export interface Villa {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: string;
  headline: string;
  description: string;
  /** Short line used by the villa preview panel. */
  line: string;
  /** Compact detail line used by the villa preview panel. */
  detail: string;
  guestCapacity: number;
  bedrooms: number;
  /** First four are shown in the showcase; all in the detail view. */
  amenities: VillaAmenity[];
  coverImage: string;
  mobileCoverImage: string;
  /** Backwards-compatible cover for the preview panel. */
  image: string;
  imageAlt: string;
  imagePosition: string;
  mobileImagePosition: string;
  gallery: VillaGalleryImage[];
  reservationValue: string;
  price?: number;
  currency?: string;
}
