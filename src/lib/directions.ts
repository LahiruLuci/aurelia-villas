import {
  propertyLocation,
  type ArrivalPoint,
} from "@/data/locations";

/**
 * Google Maps directions URL — only when a real property location is
 * configured (isDemo false + address or coordinates). In demonstration
 * mode this returns null and no directions action is shown, so visitors
 * are never sent to a fictional or unrelated place.
 */
export function directionsUrl(origin?: ArrivalPoint): string | null {
  const p = propertyLocation;
  if (p.isDemo) return null;
  if (p.googleMapsUrl) return p.googleMapsUrl;
  const destination = p.coordinates
    ? `${p.coordinates.lat},${p.coordinates.lng}`
    : p.address;
  if (!destination) return null;
  const params = new URLSearchParams({
    api: "1",
    destination,
    travelmode: "driving",
  });
  if (origin) {
    params.set(
      "origin",
      `${origin.coordinates.lat},${origin.coordinates.lng}`,
    );
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
