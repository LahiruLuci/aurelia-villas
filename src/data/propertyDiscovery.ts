/**
 * Phase 02 — THE AURELIA EXPERIENCE discovery section.
 *
 * Everything brand-specific lives here: copy, photograph and hotspot
 * coordinates. To reuse for another hotel, replace the photograph, then
 * recalibrate the hotspot percentages against the new image (desktop
 * 16:9 crop and mobile 4:5 crop are calibrated separately — a feature
 * cropped out on mobile gets `mobilePosition: null`, which hides its
 * marker while keeping it in the mobile feature selector).
 *
 * Photography: Unsplash CDN, see ASSETS.md for source and licence.
 */

export type PropertyHotspot = {
  id: string;
  number: string;
  /** Short name for the mobile selector, e.g. "Pool". */
  shortTitle: string;
  title: string;
  category: string;
  description: string;
  /** Percentage coordinates within the rendered desktop (16:9) crop. */
  desktopPosition: { x: number; y: number };
  /** Percentage coordinates within the mobile (4:5) crop, or null if cropped out. */
  mobilePosition: { x: number; y: number } | null;
  /** Which side the desktop information panel sits on. */
  panelSide: "left" | "right";
  /** Optional action wired by the section (e.g. open the villa preview). */
  action?: "villas";
  actionLabel?: string;
};

export const discoveryContent = {
  label: "THE AURELIA EXPERIENCE",
  headingLineOne: "A little closer",
  headingLineTwo: "to paradise.",
  description:
    "Tucked between swaying coconut palms and the endless blue of the Indian Ocean, Aurelia is a private retreat on Sri Lanka\u2019s southern coast. A place to slow down, reconnect and rediscover the simple pleasure of being away.",
  actionLabel: "Discover the Property",
  closingLine: "Your own rhythm, by the ocean.",
  closingActionLabel: "Explore Our Villas",
  mobileHint: "Tap to explore",
} as const;

export const propertyPhoto = {
  src: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2560&auto=format&fit=crop",
  alt: "Warm timber private villa with a curved infinity pool, sun loungers and a coconut palm, the Indian Ocean just beyond the terrace",
  /**
   * Desktop: 16:9 container over the 3:2 photograph, centred slightly
   * high so the roof, pool and loungers all stay in frame.
   * Mobile: 4:5 portrait crop anchored left, keeping the ocean glimpse,
   * pool, palm and villa veranda in frame.
   */
  desktopPosition: "center 42%",
  mobilePosition: "6% center",
} as const;

/**
 * Hotspots calibrated against the photograph above.
 * Desktop frame (16:9 crop of the 3:2 image, object-position 42%):
 * pool water lower-left, villa windows centre-right, palm trunk centre,
 * ocean sliver at the far-left terrace edge.
 * Mobile frame (4:5 crop anchored at 6%): the ocean sliver falls on the
 * very edge, so its marker is hidden and it is reached via the selector.
 */
export const propertyHotspots: PropertyHotspot[] = [
  {
    id: "infinity-pool",
    number: "01",
    shortTitle: "Pool",
    title: "The Infinity Pool",
    category: "WATER",
    description:
      "Ease into the water as the edge of the pool disappears into the horizon. A quiet place for sunlit mornings and slow afternoons.",
    desktopPosition: { x: 28, y: 75 },
    mobilePosition: { x: 47, y: 70 },
    panelSide: "right",
  },
  {
    id: "private-villas",
    number: "02",
    shortTitle: "Villas",
    title: "Private Villas",
    category: "STAY",
    description:
      "Open spaces, natural textures and generous views create a private sanctuary to return to after a day by the coast.",
    desktopPosition: { x: 64, y: 47 },
    mobilePosition: { x: 74, y: 46 },
    panelSide: "left",
    action: "villas",
    actionLabel: "Explore Our Villas",
  },
  {
    id: "tropical-gardens",
    number: "03",
    shortTitle: "Gardens",
    title: "Tropical Gardens",
    category: "NATURE",
    description:
      "Wander beneath coconut palms and through pockets of tropical greenery, where the sounds of the coast soften into the background.",
    desktopPosition: { x: 50.5, y: 40 },
    mobilePosition: { x: 85, y: 42 },
    panelSide: "left",
  },
  {
    id: "oceanfront-views",
    number: "04",
    shortTitle: "Ocean",
    title: "Oceanfront Views",
    category: "OCEAN",
    description:
      "Follow the changing colours of the Indian Ocean, from the soft light of morning to the final glow of the evening sky.",
    desktopPosition: { x: 4.5, y: 48 },
    mobilePosition: null,
    panelSide: "right",
  },
];
