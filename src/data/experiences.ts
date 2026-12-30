import { siteConfig } from "@/config/site";
/**
 * Phase 07 — BEYOND AURELIA. Configurable demonstration experiences:
 * no prices, distances, travel times, availability or wildlife sightings
 * are claimed, and destinations are not presented as nearby — the exact
 * Aurelia property location has not been established.
 *
 * Photography: Pexels CDN (Pexels License), genuine Sri Lanka subjects
 * verified visually; see ASSETS.md for sources and authenticity notes.
 */
const pexels = (id: number, w: number, h: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}`;

export const experiencesIntro = {
  label: `Beyond ${siteConfig.brand}`,
  heading: "Beyond the villa.",
  headingSecond: "Into the island.",
  description:
    "Beyond the quiet of your private retreat lies an island of ancient streets, wild landscapes and endless ocean. Discover the experiences that make Sri Lanka unforgettable.",
  action: "Explore the Island",
  hint: "Scroll to discover",
};

export interface Experience {
  id: string;
  slug: string;
  number: string;
  title: string;
  category: string;
  location: string;
  shortDescription: string;
  description: string;
  highlights: string[];
  desktopImage: string;
  mobileImage: string;
  imageAlt: string;
  imagePosition: string;
  accentColour: string;
  enquiryValue: string;
  /** Editorial rhythm: frame width (vw) and aspect on desktop journey. */
  frameWidthVw: number;
  frameAspect: string;
  frameOffsetY: string;
}

export const experiences: Experience[] = [
  {
    id: "wild-south",
    slug: "the-wild-south",
    number: "01",
    title: "The Wild South",
    category: "Wildlife",
    location: "Yala National Park",
    shortDescription:
      "Follow dusty tracks through a landscape alive with the unexpected.",
    description:
      "Discover the wild character of Sri Lanka’s southern landscapes on a safari through Yala National Park. Watch for elephants, colourful birds and other wildlife among open grasslands, rocky outcrops and watering holes.",
    highlights: [
      "Wildlife observation",
      "Safari photography",
      "Natural landscapes",
      "Guided exploration",
    ],
    desktopImage: pexels(26847447, 1200, 1500),
    mobileImage: pexels(26847447, 900, 1125),
    imageAlt: "A Sri Lankan elephant among green foliage in Yala National Park",
    imagePosition: "50% 40%",
    accentColour: "#454D35",
    enquiryValue: "The Wild South — Yala National Park",
    frameWidthVw: 34,
    frameAspect: "4 / 5",
    frameOffsetY: "0px",
  },
  {
    id: "beneath-the-blue",
    slug: "beneath-the-blue",
    number: "02",
    title: "Beneath the Blue",
    category: "Ocean",
    location: "Mirissa",
    shortDescription:
      "Discover a coastline shaped by the rhythm of the Indian Ocean.",
    description:
      "Spend time along the southern coast, where palm-lined beaches meet open water. Explore the shoreline, discover quieter stretches of sand or arrange a responsible ocean excursion when conditions allow.",
    highlights: [
      "Coastal exploration",
      "Ocean excursions",
      "Beach walks",
      "Tropical photography",
    ],
    desktopImage: pexels(35637889, 1600, 1180),
    mobileImage: pexels(35637889, 900, 1125),
    imageAlt: "Coconut palms above the curved bay and turquoise water at Mirissa",
    imagePosition: "50% 55%",
    accentColour: "#16464D",
    enquiryValue: "Beneath the Blue — Mirissa",
    frameWidthVw: 43,
    frameAspect: "5 / 4",
    frameOffsetY: "3vh",
  },
  {
    id: "echoes-of-history",
    slug: "echoes-of-history",
    number: "03",
    title: "Echoes of History",
    category: "Heritage",
    location: "Galle Fort",
    shortDescription: "Walk through centuries of stories beside the sea.",
    description:
      "Explore the atmospheric streets of Galle Fort, where historic buildings, quiet courtyards, independent galleries and coastal views create a distinctive rhythm of everyday life.",
    highlights: [
      "Historic architecture",
      "Lighthouse views",
      "Boutique shopping",
      "Heritage walks",
    ],
    desktopImage: pexels(39422968, 1100, 1460),
    mobileImage: pexels(39422968, 900, 1125),
    imageAlt: "The white Galle Fort lighthouse framed by coconut palms",
    imagePosition: "50% 35%",
    accentColour: "#835C45",
    enquiryValue: "Echoes of History — Galle Fort",
    frameWidthVw: 30,
    frameAspect: "3 / 4",
    frameOffsetY: "1vh",
  },
  {
    id: "moment-in-nature",
    slug: "a-moment-in-nature",
    number: "04",
    title: "A Moment in Nature",
    category: "Rainforest",
    location: "Kanneliya Rainforest",
    shortDescription: "Step into a quieter world of green.",
    description:
      "Follow forest paths beneath a canopy of tropical greenery. Discover gentle streams, layered vegetation and the sounds of one of Sri Lanka’s rainforest landscapes through a guided nature experience.",
    highlights: [
      "Guided forest walks",
      "Tropical biodiversity",
      "Natural streams",
      "Birdwatching",
    ],
    desktopImage: pexels(29352864, 1600, 1180),
    mobileImage: pexels(29352864, 900, 1125),
    imageAlt: "A quiet stream over rocks beneath dense Sri Lankan rainforest canopy",
    imagePosition: "50% 45%",
    accentColour: "#193E32",
    enquiryValue: "A Moment in Nature — Kanneliya Rainforest",
    frameWidthVw: 43,
    frameAspect: "5 / 4",
    frameOffsetY: "3.5vh",
  },
  {
    id: "art-of-tea",
    slug: "the-art-of-tea",
    number: "05",
    title: "The Art of Tea",
    category: "Culture",
    location: "Southern Tea Country",
    shortDescription: "Discover the story behind a cup of Ceylon tea.",
    description:
      "Journey through the softer green landscapes of southern Sri Lanka and discover the traditions, craft and everyday care behind Ceylon tea.",
    highlights: [
      "Tea estate landscapes",
      "Tea-making traditions",
      "Guided tea tasting",
      "Local craftsmanship",
    ],
    desktopImage: pexels(15275027, 1200, 1500),
    mobileImage: pexels(15275027, 900, 1125),
    imageAlt: "Terraced rows of tea bushes on a green Sri Lankan hillside",
    imagePosition: "50% 60%",
    accentColour: "#526B48",
    enquiryValue: "The Art of Tea — Southern Tea Country",
    frameWidthVw: 34,
    frameAspect: "4 / 5",
    frameOffsetY: "1vh",
  },
  {
    id: "chasing-the-sunset",
    slug: "chasing-the-sunset",
    number: "06",
    title: "Chasing the Sunset",
    category: "Slow Travel",
    location: "Southern Coast",
    shortDescription: "Let the last light of the day find you by the ocean.",
    description:
      "Walk along the shore as the evening settles over the southern coast. Watch the changing colours of the horizon and discover the quiet pleasure of an unhurried island evening.",
    highlights: [
      "Sunset beach walks",
      "Coastal viewpoints",
      "Romantic moments",
      "Evening photography",
    ],
    desktopImage: pexels(319976, 1700, 1180),
    mobileImage: pexels(319976, 900, 1125),
    imageAlt: "Golden sunset over the southern coast with palm silhouettes",
    imagePosition: "55% 50%",
    accentColour: "#985D44",
    enquiryValue: "Chasing the Sunset — Southern Coast",
    frameWidthVw: 45,
    frameAspect: "5 / 4",
    frameOffsetY: "2.5vh",
  },
];

export const experiencesClosing = {
  label: "Your Island Journey",
  heading: "Make the island",
  headingSecond: "your own.",
  description:
    "Tell us what you would love to explore, and let us help you shape a stay around the experiences that matter to you.",
  action: "Plan My Experience",
};
