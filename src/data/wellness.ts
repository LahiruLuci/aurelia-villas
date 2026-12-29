const unsplash = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&h=${h}&auto=format&fit=crop`;

/**
 * Phase 06 — THE WELLNESS SANCTUARY. Configurable demonstration content:
 * fictional treatments and durations, no prices, qualifications, medical
 * benefits or confirmed availability are claimed.
 */

export const wellnessIntro = {
  label: "The Wellness Sanctuary",
  heading: "The luxury of",
  headingSecond: "slowing down.",
  description:
    "Leave the world outside for a little while. Surrounded by tropical greenery and the gentle rhythm of the ocean, discover a collection of rituals inspired by the island’s natural beauty.",
  detail: "A moment entirely your own.",
  image: unsplash("1596178065887-1198b6148b2b", 1100, 1500),
  imageAlt:
    "Tropical villa gardens and a still pool lined with coconut palms leading towards the ocean",
  imagePosition: "50% 50%",
  detailImage: unsplash("1608571423902-eed4a5ad8108", 1100, 760),
  detailAlt: "Amber botanical oil bottle in warm light with palm-leaf shadows",
  detailPosition: "50% 50%",
  caption: "Botanical oils, warm light, quiet gardens.",
};

export interface WellnessRitual {
  id: string;
  number: string;
  intention: string;
  name: string;
  category: string;
  duration: string;
  setting: string;
  description: string;
  highlights: string[];
  image: string;
  mobileImage: string;
  imageAlt: string;
  imagePosition: string;
}

export const wellnessRituals: WellnessRitual[] = [
  {
    id: "island-ritual",
    number: "01",
    intention: "Unwind",
    name: "The Island Ritual",
    category: "Traditional Oil Massage",
    duration: "90 Minutes",
    setting: "Private Spa Pavilion",
    description:
      "Warm botanical oils, gentle movements and the quiet surroundings of a tropical pavilion create an unhurried moment of island-inspired relaxation.",
    highlights: [
      "Warm botanical oils",
      "Traditional massage techniques",
      "Private treatment setting",
      "Herbal refreshments",
    ],
    image: unsplash("1544161515-4ab6ce6db874", 1800, 1150),
    mobileImage: unsplash("1544161515-4ab6ce6db874", 1000, 1250),
    imageAlt: "Warm oil being poured during a traditional massage treatment",
    imagePosition: "50% 45%",
  },
  {
    id: "botanical-renewal",
    number: "02",
    intention: "Refresh",
    name: "Botanical Renewal",
    category: "Natural Body Ritual",
    duration: "75 Minutes",
    setting: "Garden Sanctuary",
    description:
      "Discover a sensory ritual inspired by the island’s botanical traditions, with natural ingredients, delicate fragrances and time to simply relax.",
    highlights: [
      "Botanical ingredients",
      "Coconut and herbal elements",
      "Natural fragrances",
      "Private garden setting",
    ],
    image: unsplash("1596040033229-a9821ebd058d", 1800, 1150),
    mobileImage: unsplash("1596040033229-a9821ebd058d", 1000, 1250),
    imageAlt: "Natural spices, herbs and botanical ingredients arranged on linen",
    imagePosition: "50% 50%",
  },
  {
    id: "ocean-serenity",
    number: "03",
    intention: "Reconnect",
    name: "Ocean Serenity",
    category: "Relaxation Massage",
    duration: "60 Minutes",
    setting: "Oceanfront Pavilion",
    description:
      "Listen to the rhythm of the waves while gentle, unhurried movements invite you to settle into the present moment.",
    highlights: [
      "Oceanfront setting",
      "Gentle relaxation massage",
      "Aromatic oils",
      "Private surroundings",
    ],
    image: unsplash("1560750588-73207b1ef5b8", 1800, 1150),
    mobileImage: unsplash("1560750588-73207b1ef5b8", 1000, 1250),
    imageAlt: "Quiet tropical garden pavilion with a plunge pool and rattan chair",
    imagePosition: "50% 55%",
  },
  {
    id: "morning-stillness",
    number: "04",
    intention: "Find stillness",
    name: "Morning Stillness",
    category: "Private Yoga & Meditation",
    duration: "45 Minutes",
    setting: "Sunrise Yoga Deck",
    description:
      "Begin the morning with gentle movement, mindful breathing and an open view of the ocean as the island slowly wakes.",
    highlights: [
      "Private yoga setting",
      "Gentle guided movement",
      "Optional meditation",
      "Ocean views",
    ],
    image: unsplash("1544367567-0f2fcb009e0b", 1800, 1150),
    mobileImage: unsplash("1544367567-0f2fcb009e0b", 1000, 1250),
    imageAlt: "Silhouette practising yoga beside the ocean at sunrise",
    imagePosition: "50% 50%",
  },
];

export const wellnessTimeOptions = [
  "Morning",
  "Afternoon",
  "Evening",
  "Flexible",
] as const;
