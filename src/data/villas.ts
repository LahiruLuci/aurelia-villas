import type { Villa } from "@/types/villa";

const unsplash = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&h=${h}&auto=format&fit=crop`;

/**
 * Single source of truth for the villa collection (Phase 03), the villa
 * preview panel and the reservation panel. Fictional demonstration
 * content — replace copy, photography and coordinates of fact with a real
 * property's before commercial launch. Prices are intentionally absent.
 * Add a villa by adding an entry here; navigation, counters, gallery and
 * selectors adapt automatically.
 */
export const villas: Villa[] = [
  {
    id: "ocean-villa",
    slug: "the-ocean-villa",
    name: "The Ocean Villa",
    shortName: "Ocean",
    category: "Oceanfront Retreat",
    headline: "Wake up to the horizon.",
    description:
      "Open the doors to uninterrupted ocean views, step into your private infinity pool and spend the afternoon watching the coastline change with the light.",
    line: "Infinity pool, palms and an uninterrupted horizon.",
    detail: "Oceanfront · Private pool · Sleeps 4",
    guestCapacity: 4,
    bedrooms: 2,
    amenities: [
      { icon: "users", label: "Up to 4 Guests" },
      { icon: "bed", label: "Two bedrooms" },
      { icon: "waves", label: "Private infinity pool" },
      { icon: "sunset", label: "Ocean views" },
      { icon: "terrace", label: "Outdoor terrace" },
      { icon: "bed", label: "King-size beds" },
      { icon: "wifi", label: "Complimentary Wi-Fi" },
    ],
    coverImage: unsplash("1582719508461-905c673771fd", 1920, 1440),
    mobileCoverImage: unsplash("1582719508461-905c673771fd", 1080, 1350),
    image: unsplash("1582719508461-905c673771fd", 1200, 800),
    imageAlt:
      "Infinity pool and timber deck with loungers facing the ocean at sunrise",
    imagePosition: "50% 55%",
    mobileImagePosition: "62% 50%",
    gallery: [
      {
        src: unsplash("1582719508461-905c673771fd", 1920, 1280),
        alt: "Infinity pool deck facing the ocean at sunrise",
        caption: "Exterior",
      },
      {
        src: unsplash("1520250497591-112f2f40a3f4", 1920, 1280),
        alt: "Tropical villa pool surrounded by coconut palms",
        caption: "Terrace",
      },
      {
        src: unsplash("1618773928121-c32242e63f39", 1920, 1280),
        alt: "Warm villa bedroom with king-size bed and soft lamplight",
        caption: "Interior",
      },
      {
        src: unsplash("1584622650111-993a426fbf0a", 1920, 1280),
        alt: "Bright bathroom with glass shower and timber-framed mirror",
        caption: "Detail",
      },
    ],
    reservationValue: "ocean-villa",
  },
  {
    id: "palm-villa",
    slug: "the-palm-villa",
    name: "The Palm Villa",
    shortName: "Palm",
    category: "Tropical Sanctuary",
    headline: "A quieter corner of the island.",
    description:
      "Surrounded by lush tropical greenery, The Palm Villa offers an intimate setting for slow mornings, private moments and evenings beneath the palms.",
    line: "Warm timber, white linen and slow garden mornings.",
    detail: "Garden setting · Terrace · Sleeps 2",
    guestCapacity: 2,
    bedrooms: 1,
    amenities: [
      { icon: "users", label: "Up to 2 Guests" },
      { icon: "bed", label: "One bedroom" },
      { icon: "trees", label: "Tropical garden" },
      { icon: "terrace", label: "Private terrace" },
      { icon: "bed", label: "King-size bed" },
      { icon: "sunset", label: "Outdoor seating" },
      { icon: "wifi", label: "Complimentary Wi-Fi" },
    ],
    coverImage: unsplash("1600585154340-be6161a56a0c", 1920, 1440),
    mobileCoverImage: unsplash("1600585154340-be6161a56a0c", 1080, 1350),
    image: unsplash("1600585154340-be6161a56a0c", 1200, 800),
    imageAlt:
      "Timber and glass villa glowing at dusk beneath a large garden tree",
    imagePosition: "50% 50%",
    mobileImagePosition: "58% 50%",
    gallery: [
      {
        src: unsplash("1600585154340-be6161a56a0c", 1920, 1280),
        alt: "Timber villa beneath garden trees at dusk",
        caption: "Exterior",
      },
      {
        src: unsplash("1611892440504-42a792e24d32", 1920, 1280),
        alt: "Calm villa bedroom in warm wood with soft evening light",
        caption: "Interior",
      },
      {
        src: unsplash("1600210492486-724fe5c67fb0", 1920, 1280),
        alt: "Light-filled living space with indoor plants and garden views",
        caption: "Interior",
      },
      {
        src: unsplash("1615874959474-d609969a20ed", 1920, 1280),
        alt: "Garden bedroom with hanging plants and natural textures",
        caption: "Detail",
      },
    ],
    reservationValue: "palm-villa",
  },
  {
    id: "sunset-villa",
    slug: "the-sunset-villa",
    name: "The Sunset Villa",
    shortName: "Sunset",
    category: "Golden Hour Escape",
    headline: "Evenings worth staying for.",
    description:
      "Gather on the terrace as the sky turns gold. With generous living spaces and a poolside setting, The Sunset Villa invites you to share the island at your own pace.",
    line: "Golden light, still water and evenings that linger.",
    detail: "Sunset facing · Pool cabanas · Sleeps 6",
    guestCapacity: 6,
    bedrooms: 3,
    amenities: [
      { icon: "users", label: "Up to 6 Guests" },
      { icon: "bed", label: "Three bedrooms" },
      { icon: "waves", label: "Private swimming pool" },
      { icon: "sunset", label: "Sunset-facing terrace" },
      { icon: "terrace", label: "Spacious living area" },
      { icon: "utensils", label: "Outdoor dining" },
      { icon: "wifi", label: "Complimentary Wi-Fi" },
    ],
    coverImage: unsplash("1551882547-ff40c63fe5fa", 1920, 1440),
    mobileCoverImage: unsplash("1551882547-ff40c63fe5fa", 1080, 1350),
    image: unsplash("1551882547-ff40c63fe5fa", 1200, 800),
    imageAlt:
      "White villa and still pool beneath palm trees and a pink sunset sky",
    imagePosition: "50% 55%",
    mobileImagePosition: "50% 50%",
    gallery: [
      {
        src: unsplash("1551882547-ff40c63fe5fa", 1920, 1280),
        alt: "Villa pool reflecting a pink sunset sky and palm trees",
        caption: "Exterior",
      },
      {
        src: unsplash("1571003123894-1f0594d2b5d9", 1920, 1280),
        alt: "Pool cabanas at dusk beneath an evening sky",
        caption: "Terrace",
      },
      {
        src: unsplash("1571896349842-33c89424de2d", 1920, 1280),
        alt: "Illuminated pool and villa terrace in the early evening",
        caption: "Terrace",
      },
      {
        src: unsplash("1618221195710-dd6b41faaea6", 1920, 1280),
        alt: "Warm, spacious living room with natural materials",
        caption: "Interior",
      },
    ],
    reservationValue: "sunset-villa",
  },
];
