import { siteConfig } from "@/config/site";
/**
 * Phase 04 — A DAY AT AURELIA.
 * Five matched lighting states of the same villa (supplied photographs,
 * desktop + mobile sets). Times are illustrative storytelling chapters,
 * not live astronomical data. Edit copy/times/images here to reuse the
 * section for another property.
 */
export interface DayChapter {
  id: string;
  /** Timeline label (desktop) */
  name: string;
  /** Timeline label (mobile) */
  shortName: string;
  /** Small label, e.g. "01 / DAWN" */
  label: string;
  /** Minutes after midnight at this keyframe */
  minutes: number;
  heading: string;
  headingItalic: string;
  description: string;
  /** Desktop photograph (1672x941) */
  image: string;
  /** Mobile photograph (752x940), identical crop across states */
  mobileImage: string;
  /** Interface text colour for this state */
  ink: string;
}

const img = (name: string) => `/images/day-experience/${name}.webp`;
const mobileImg = (name: string) => `/images/day-experience/mobile/${name}.webp`;

export const dayChapters: DayChapter[] = [
  {
    id: "dawn",
    name: "First Light",
    shortName: "Dawn",
    label: "01 / DAWN",
    minutes: 6 * 60 + 12,
    heading: "Before the world",
    headingItalic: "wakes.",
    description:
      "Watch the first light reach the ocean as the island slowly begins another day.",
    image: img("dawn"),
    mobileImage: mobileImg("dawn"),
    ink: "#FFF9EF",
  },
  {
    id: "morning",
    name: "Morning",
    shortName: "Morning",
    label: "02 / MORNING",
    minutes: 10 * 60 + 30,
    heading: "Nowhere else",
    headingItalic: "to be.",
    description:
      "A leisurely breakfast, a swim in the sun and the simple pleasure of an unhurried morning.",
    image: img("morning"),
    mobileImage: mobileImg("morning"),
    ink: "#FFFFFF",
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    shortName: "Gold",
    label: "03 / AFTERNOON",
    minutes: 16 * 60 + 45,
    heading: "Everything turns",
    headingItalic: "to gold.",
    description:
      "The afternoon softens, the shadows grow longer and the coast takes on a warmer shade.",
    image: img("golden-hour"),
    mobileImage: mobileImg("golden-hour"),
    ink: "#FFF6E7",
  },
  {
    id: "twilight",
    name: "Sunset",
    shortName: "Sunset",
    label: "04 / SUNSET",
    minutes: 18 * 60 + 24,
    heading: "Stay for",
    headingItalic: "the afterglow.",
    description:
      "As the sun slips beyond the horizon, the skies linger in shades of peach, rose and amber.",
    image: img("twilight"),
    mobileImage: mobileImg("twilight"),
    ink: "#FFF3E2",
  },
  {
    id: "night",
    name: "Night",
    shortName: "Night",
    label: "05 / NIGHT",
    minutes: 21 * 60 + 15,
    heading: "The night",
    headingItalic: "is yours.",
    description:
      "Warm lights, a gentle ocean breeze and a sky full of stars bring the day to a quiet close.",
    image: img("night"),
    mobileImage: mobileImg("night"),
    ink: "#F5EBDD",
  },
];

export const dayIntro = {
  label: `THE RHYTHM OF ${siteConfig.name}`,
  heading: "A day",
  headingItalic: `at ${siteConfig.brand}.`,
  description:
    "From the first light over the ocean to the last glow of the evening, discover how a day unfolds on the southern coast of Sri Lanka.",
  hint: "Scroll to experience the day",
};
