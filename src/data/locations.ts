import { siteConfig } from "@/config/site";
/**
 * Phase 09 — THE JOURNEY TO AURELIA.
 *
 * DEMONSTRATION MODE: Aurelia is fictional and has no verified address or
 * coordinates. The destination is shown only as a broad southern-coastal
 * region, routes are illustrative, and no distances, durations, prices or
 * exact directions are displayed. A future hotel owner sets
 * `isDemo = false in src/config/site.ts` with a real address/coordinates (and
 * optional verified distance/duration per arrival point) to enable the
 * Google Maps directions action — see src/lib/directions.ts.
 *
 * Map outline: Sri Lanka polygon from Natural Earth (public domain) via
 * the world-atlas TopoJSON distribution (countries-50m), projected
 * equirectangularly with a cos(latitude) correction into a 520×640
 * viewBox. Marker positions are projected from the real coordinates
 * below with the same projection, so geography stays accurate at any size.
 */

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface ArrivalPoint {
  id: string;
  name: string;
  shortName: string;
  coordinates: Coordinates;
  journeyTitle: string;
  description: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  /** Only display when verified for a real property. */
  verifiedDistanceKm?: number;
  verifiedDurationMinutes?: number;
  /** Illustrative journey waypoints (lat/lng), origin → destination. */
  routeWaypoints: Coordinates[];
  label: { x: number; y: number; anchor: "start" | "middle" | "end" };
}

export interface PropertyLocation {
  name: string;
  region: string;
  address?: string;
  coordinates?: Coordinates;
  googleMapsUrl?: string;
  isDemo: boolean;
  /** Illustrative southern-coastal region centre (demo mode only). */
  illustrativeRegion: Coordinates;
}

export const propertyLocation: PropertyLocation = {
  ...siteConfig.map,
  name: siteConfig.fullName,
  region: siteConfig.location,
  isDemo: siteConfig.isDemo,
  illustrativeRegion: siteConfig.map.coordinates ?? siteConfig.map.illustrativeRegion,
};

/* ---- Map projection (shared by outline, markers and routes) ---- */
export const MAP_VIEWBOX = { width: 520, height: 640 };
const K = 150;
const COS = Math.cos((7.9 * Math.PI) / 180);
const LON0 = 79.62;
const LAT0 = 9.92;
const OX = 88;
const OY = 14;

export function project({ lat, lng }: Coordinates): { x: number; y: number } {
  return { x: OX + (lng - LON0) * COS * K, y: OY + (LAT0 - lat) * K };
}

/** Sri Lanka land paths (main island + northern islets), Natural Earth. */
export const SRI_LANKA_PATHS: string[] = [
  "M139.9 57.5 L130.8 59.0 L123.3 49.1 L121.7 44.7 L123.3 41.8 L125.5 40.3 L128.1 40.8 L131.4 50.2 L139.9 57.5 Z",
  "M126.0 144.4 L130.3 155.6 L118.0 148.1 L110.0 141.6 L106.7 136.4 L123.9 142.1 L126.0 144.4 Z",
  "M142.1 30.1 L156.0 30.9 L171.5 30.4 L182.2 32.5 L200.4 55.6 L250.1 97.0 L277.4 139.2 L279.5 148.3 L283.3 156.2 L289.7 158.5 L295.6 162.1 L322.3 202.8 L325.5 210.8 L325.0 219.7 L326.6 226.2 L334.1 229.6 L342.6 231.2 L348.5 237.4 L356.0 269.7 L356.0 279.8 L357.6 284.3 L391.8 334.5 L394.0 340.8 L393.4 345.5 L394.5 349.4 L400.9 358.2 L411.6 382.2 L416.4 387.7 L422.9 408.7 L423.4 448.8 L421.3 466.8 L414.8 488.7 L407.4 509.8 L398.8 525.1 L387.6 538.2 L349.6 565.8 L338.4 571.5 L288.6 588.7 L252.2 605.1 L218.0 609.5 L184.3 600.7 L158.6 579.0 L145.8 547.3 L136.7 514.2 L123.3 477.5 L113.7 364.2 L108.9 332.4 L100.9 292.1 L101.9 274.6 L107.3 258.0 L107.3 294.7 L112.1 299.1 L115.8 294.4 L119.6 256.4 L122.3 240.3 L135.6 198.3 L136.2 190.8 L133.5 174.9 L134.0 167.1 L154.4 137.7 L159.2 120.5 L161.8 103.0 L160.8 84.0 L157.0 65.3 L173.6 71.3 L182.7 77.8 L191.8 82.2 L199.3 79.9 L207.8 79.9 L202.0 69.7 L182.7 60.3 L151.1 54.6 L141.5 47.0 L137.8 40.5 L139.4 33.0 L142.1 30.1 Z",
];
/** Main island ring, used for the coastline draw animation. */
export const SRI_LANKA_MAIN_PATH = SRI_LANKA_PATHS[2];

const pexels = (id: number, w = 1200, h = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}`;
const unsplash = (id: string, w = 1200, h = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

const DEST = propertyLocation.illustrativeRegion;

export const arrivalPoints: ArrivalPoint[] = [
  {
    id: "airport",
    name: "Bandaranaike International Airport",
    shortName: "International Airport",
    coordinates: { lat: 7.1808, lng: 79.8841 },
    journeyTitle: "Your coastal journey",
    description:
      "Begin your journey along Sri Lanka’s southern coast, with private transfer arrangements available on request.",
    image: unsplash("1600585154340-be6161a56a0c"),
    imageAlt: "A timber villa glowing at dusk beneath a large garden tree",
    imageCaption: "Arriving at your private retreat.",
    routeWaypoints: [
      { lat: 7.1808, lng: 79.8841 },
      { lat: 6.9271, lng: 79.8612 },
      { lat: 6.42, lng: 79.99 },
      { lat: 6.0535, lng: 80.221 },
      DEST,
    ],
    label: { x: 112, y: 421, anchor: "end" },
  },
  {
    id: "colombo",
    name: "Colombo",
    shortName: "Colombo",
    coordinates: { lat: 6.9271, lng: 79.8612 },
    journeyTitle: "From the city to the sea",
    description:
      "Leave the energy of the capital behind and follow the coast south, towards slower mornings and open water.",
    image: pexels(33511789),
    imageAlt: "Colombo skyline and the Lotus Tower above Beira Lake",
    imageCaption: "Colombo, before the coast road south.",
    routeWaypoints: [
      { lat: 6.9271, lng: 79.8612 },
      { lat: 6.42, lng: 79.99 },
      { lat: 6.0535, lng: 80.221 },
      DEST,
    ],
    label: { x: 108, y: 467, anchor: "end" },
  },
  {
    id: "galle",
    name: "Galle",
    shortName: "Galle",
    coordinates: { lat: 6.0535, lng: 80.221 },
    journeyTitle: "A short hop along the shore",
    description:
      "From the historic streets of Galle Fort, the southern coast unfolds gently towards your private retreat.",
    image: pexels(39422968),
    imageAlt: "The white Galle Fort lighthouse framed by coconut palms",
    imageCaption: "Galle Fort lighthouse.",
    routeWaypoints: [
      { lat: 6.0535, lng: 80.221 },
      { lat: 5.995, lng: 80.31 },
      DEST,
    ],
    label: { x: 162, y: 620, anchor: "end" },
  },
  {
    id: "mirissa",
    name: "Mirissa",
    shortName: "Mirissa",
    coordinates: { lat: 5.9483, lng: 80.4716 },
    journeyTitle: "Already by the ocean",
    description:
      `From Mirissa’s palm-lined bay, continue a little further along the coast to the quiet of ${siteConfig.brand}.`,
    image: pexels(35637889),
    imageAlt: "Coconut palms above the curved bay and turquoise water at Mirissa",
    imageCaption: "The bay at Mirissa.",
    routeWaypoints: [
      { lat: 5.9483, lng: 80.4716 },
      { lat: 5.962, lng: 80.425 },
      DEST,
    ],
    label: { x: 228, y: 624, anchor: "start" },
  },
  {
    id: "kandy",
    name: "Kandy",
    shortName: "Kandy",
    coordinates: { lat: 7.2906, lng: 80.6337 },
    journeyTitle: "From the hills to the horizon",
    description:
      "Journey south from Kandy’s lake and temple hills, through green country, to the warmth of the southern coast.",
    image: pexels(39797656),
    imageAlt: "Sunrise over Kandy Lake framed by tree branches and its white parapet",
    imageCaption: "First light over Kandy Lake.",
    routeWaypoints: [
      { lat: 7.2906, lng: 80.6337 },
      { lat: 6.92, lng: 80.56 },
      { lat: 6.48, lng: 80.46 },
      { lat: 6.12, lng: 80.36 },
      DEST,
    ],
    label: { x: 252, y: 412, anchor: "start" },
  },
];

/** Smooth SVG path through projected waypoints (Catmull-Rom → Bézier). */
export function routePath(point: ArrivalPoint): string {
  const pts = point.routeWaypoints.map(project);
  if (pts.length < 2) return "";
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/** Initial bearing (degrees) from one coordinate to another. */
export function bearingDeg(from: Coordinates, to: Coordinates): number {
  const φ1 = (from.lat * Math.PI) / 180;
  const φ2 = (to.lat * Math.PI) / 180;
  const Δλ = ((to.lng - from.lng) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
