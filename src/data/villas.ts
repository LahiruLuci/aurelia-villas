import type { Villa } from "@/types/hero";

const unsplash = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&h=${h}&auto=format&fit=crop`;

/** Configurable villa collection shown in the preview panel. */
export const villas: Villa[] = [
  {
    id: "ocean-villa",
    name: "The Ocean Villa",
    line: "Infinity pool, palms and an uninterrupted horizon.",
    detail: "Oceanfront · Private pool · Sleeps 4",
    image: unsplash("1520250497591-112f2f40a3f4", 1200, 800),
    imageAlt: "Tropical villa pool surrounded by coconut palms",
  },
  {
    id: "palm-villa",
    name: "The Palm Villa",
    line: "Warm timber, white linen and slow garden mornings.",
    detail: "Garden setting · Terrace · Sleeps 2",
    image: unsplash("1611892440504-42a792e24d32", 1200, 800),
    imageAlt: "Calm villa bedroom in warm wood with soft evening light",
  },
  {
    id: "sunset-villa",
    name: "The Sunset Villa",
    line: "Golden light, still water and evenings that linger.",
    detail: "Sunset facing · Pool cabanas · Sleeps 6",
    image: unsplash("1571003123894-1f0594d2b5d9", 1200, 800),
    imageAlt: "Pool cabanas at dusk beneath a violet evening sky",
  },
];
