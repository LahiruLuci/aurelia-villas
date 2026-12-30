/**
 * Phase 08 — THE AURELIA GALLERY. Configurable photography collection.
 * Photographs are the exceptional frames already used across the site
 * (Unsplash / Pexels CDN, licences in ASSETS.md) so the gallery feels like
 * one property and one island; replace src values with a real property's
 * own photography without touching the interface. Counts are computed —
 * never hardcode them. Demonstration brand: see siteConfig.isDemo.
 */
const unsplash = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}${h ? `&h=${h}` : ""}&auto=format&fit=crop`;
const pexels = (id: number, w: number, h?: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}${h ? `&h=${h}` : ""}`;

export const galleryCategories = [
  "All Moments",
  "The Villas",
  "By the Water",
  "The Table",
  "Stillness",
  "Island Life",
] as const;
export type GalleryCategory = (typeof galleryCategories)[number];
export type PhotoCategory = Exclude<GalleryCategory, "All Moments">;

export interface GalleryPhoto {
  id: string;
  /** Full-screen viewer source (natural aspect, contain). */
  src: string;
  thumbnail: string;
  mobileSrc: string;
  alt: string;
  caption: string;
  category: PhotoCategory;
  /** Natural width/height ratio, for contain geometry. */
  ratio: number;
  objectPosition: string;
  featured?: boolean;
  /** Desktop floating placement (deterministic, % of canvas). */
  placement?: { left: string; top: string; width: string; aspect: string };
  /** Parallax depth: 1 background, 2 middle, 3 foreground. */
  depth: 1 | 2 | 3;
  source: string;
  licence: string;
}

const U = "Unsplash CDN";
const UL = "Unsplash License";
const P = "Pexels CDN";
const PL = "Pexels License";

type Seed = Omit<GalleryPhoto, "src" | "thumbnail" | "mobileSrc" | "source" | "licence"> & {
  custom?: Pick<GalleryPhoto, "src" | "thumbnail" | "mobileSrc" | "source" | "licence">;
  u?: string;
  p?: number;
};

const seeds: Seed[] = [
  // — Featured desktop composition (placement order = brief §7) —
  { id: "bedroom-morning", u: "1582719478250-c89cae4dc85b", category: "The Villas", caption: "Where mornings begin slowly.", alt: "Villa bedroom with white linen, warm wood and morning light through open curtains", ratio: 1.5, objectPosition: "38% 45%", featured: true, depth: 2, placement: { left: "4%", top: "5%", width: "19vw", aspect: "4 / 5" } },
  { id: "breakfast-table", u: "1493770348161-369560ae357d", category: "The Table", caption: "A table set for the morning.", alt: "Bright breakfast table with tropical fruit bowls, eggs and tea", ratio: 1.33, objectPosition: "50% 45%", featured: true, depth: 3, placement: { left: "26.5%", top: "3.5%", width: "14vw", aspect: "3 / 2" } },
  { id: "infinity-ocean", u: "1540541338287-41700207dee6", category: "By the Water", caption: "The first light over the ocean.", alt: "Infinity pool and coconut palms above the Indian Ocean", ratio: 1.5, objectPosition: "50% 42%", featured: true, depth: 1, placement: { left: "70%", top: "4.5%", width: "26vw", aspect: "4 / 3" } },
  { id: "plunge-pavilion", u: "1560750588-73207b1ef5b8", category: "Stillness", caption: "A moment of stillness.", alt: "Garden plunge-pool pavilion surrounded by tropical greenery", ratio: 1.57, objectPosition: "50% 50%", featured: true, depth: 2, placement: { left: "5%", top: "45%", width: "19vw", aspect: "3 / 2" } },
  { id: "candlelit-dinner", u: "1414235077428-338989a2e8c0", category: "The Table", caption: "A table set for two.", alt: "Candlelit fine-dining table with wine glasses and a beautifully plated dish", ratio: 0.8, objectPosition: "50% 55%", featured: true, depth: 3, placement: { left: "78%", top: "38%", width: "16vw", aspect: "3 / 4" } },
  { id: "mirissa-coast", p: 35637889, category: "Island Life", caption: "The colours of the southern coast.", alt: "Coconut palms above the curved bay and turquoise water at Mirissa", ratio: 1.36, objectPosition: "50% 55%", featured: true, depth: 1, placement: { left: "7%", top: "72%", width: "27vw", aspect: "16 / 10" } },
  { id: "evening-pool", u: "1561501900-3701fa6a0864", category: "By the Water", caption: "An evening by the infinity pool.", alt: "Infinity pool and villa terrace glowing in golden evening light beside the ocean", ratio: 1.5, objectPosition: "62% 48%", featured: true, depth: 2, placement: { left: "72%", top: "71%", width: "19vw", aspect: "1 / 1" } },
  // — The Villas —
  { id: "timber-villa-dusk", u: "1600585154340-be6161a56a0c", category: "The Villas", caption: "Beyond the garden.", alt: "Timber and glass villa glowing at dusk beneath a large garden tree", ratio: 1.33, objectPosition: "50% 50%", depth: 1 },
  { id: "bedroom-lamplight", u: "1618773928121-c32242e63f39", category: "The Villas", caption: "A quiet corner of the villa.", alt: "Warm villa bedroom with king-size bed and soft lamplight", ratio: 1.5, objectPosition: "50% 50%", depth: 2 },
  { id: "living-plants", u: "1600210492486-724fe5c67fb0", category: "The Villas", caption: "Light, held gently.", alt: "Light-filled living space with indoor plants and garden views", ratio: 1.5, objectPosition: "50% 50%", depth: 2 },
  { id: "bathroom-timber", u: "1584622650111-993a426fbf0a", category: "The Villas", caption: "Natural materials, quiet detail.", alt: "Bright bathroom with glass shower and timber-framed mirror", ratio: 1.5, objectPosition: "50% 50%", depth: 3 },
  // — By the Water —
  { id: "pool-sunrise", u: "1582719508461-905c673771fd", category: "By the Water", caption: "Still water, first light.", alt: "Infinity pool and timber deck with loungers facing the ocean at sunrise", ratio: 1.33, objectPosition: "50% 55%", depth: 1 },
  { id: "pool-palms", u: "1520250497591-112f2f40a3f4", category: "By the Water", caption: "An afternoon beneath the palms.", alt: "Tropical villa pool surrounded by coconut palms", ratio: 1.5, objectPosition: "50% 50%", depth: 2 },
  { id: "pool-illuminated", u: "1571896349842-33c89424de2d", category: "By the Water", caption: "The pool, after dark.", alt: "Illuminated pool and villa terrace in the early evening", ratio: 1.5, objectPosition: "50% 50%", depth: 2 },
  // — The Table —
  { id: "island-curry", u: "1631452180519-c014fe946bc7", category: "The Table", caption: "The warmth of island hospitality.", alt: "Coconut curry served with rice and island spices", ratio: 1.33, objectPosition: "50% 50%", depth: 2 },
  { id: "dinner-terrace", u: "1559339352-11d035aa65de", category: "The Table", caption: "Dinner, as the light leaves.", alt: "Oceanfront dining terrace at dusk with set tables", ratio: 1.33, objectPosition: "50% 50%", depth: 2 },
  { id: "spice-detail", u: "1509358271058-acd22cc93898", category: "The Table", caption: "Cinnamon, cardamom, patience.", alt: "Island spices arranged in small bowls", ratio: 1.5, objectPosition: "50% 50%", depth: 3 },
  // — Stillness —
  { id: "oil-massage", u: "1544161515-4ab6ce6db874", category: "Stillness", caption: "Hands that slow time.", alt: "Warm oil massage in a calm treatment setting", ratio: 1.57, objectPosition: "50% 50%", depth: 2 },
  { id: "botanical-oil", u: "1608571423902-eed4a5ad8108", category: "Stillness", caption: "Botanical, by hand.", alt: "Amber botanical oil bottle with palm-leaf shadows", ratio: 1.45, objectPosition: "50% 50%", depth: 3 },
  { id: "yoga-sunrise", u: "1544367567-0f2fcb009e0b", category: "Stillness", caption: "Saluting the first light.", alt: "Yoga silhouette beside the ocean at sunrise", ratio: 1.57, objectPosition: "50% 50%", depth: 2 },
  // — Island Life —
  { id: "yala-elephant", p: 26847447, category: "Island Life", caption: "The wild south, at dawn.", alt: "A Sri Lankan elephant among green foliage in Yala National Park", ratio: 0.8, objectPosition: "50% 40%", depth: 2 },
  { id: "galle-lighthouse", p: 39422968, category: "Island Life", caption: "Echoes of history.", alt: "The white Galle Fort lighthouse framed by coconut palms", ratio: 0.75, objectPosition: "50% 35%", depth: 2 },
  { id: "tea-terraces", p: 15275027, category: "Island Life", caption: "The story behind the cup.", alt: "Terraced tea rows on a Sri Lankan hillside", ratio: 0.8, objectPosition: "50% 50%", depth: 2 },
  { id: "southern-sunset", p: 319976, category: "Island Life", caption: "Under a sky full of colour.", alt: "Golden sunset with palm silhouettes on the southern coast", ratio: 1.44, objectPosition: "50% 50%", depth: 1 },
];

export const galleryPhotos: GalleryPhoto[] = seeds.map((s) => {
  const { u, p, custom, ...rest } = s;
  if (custom) return { ...rest, ...custom };
  return {
    ...rest,
    src: u ? unsplash(u, 1920) : pexels(p!, 1920),
    thumbnail: u ? unsplash(u, 320, 216) : pexels(p!, 320, 216),
    mobileSrc: u ? unsplash(u, 900, 1125) : pexels(p!, 900, 1125),
    source: u ? U : P,
    licence: u ? UL : PL,
  };
});

export const featuredPhotos = galleryPhotos.filter((p) => p.featured);

/** Mobile magazine composition, in display order. */
export const mobilePhotoIds = [
  "bedroom-morning",
  "breakfast-table",
  "candlelit-dinner",
  "mirissa-coast",
  "infinity-ocean",
  "evening-pool",
];
