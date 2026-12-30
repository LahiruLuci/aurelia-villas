import { siteConfig } from "@/config/site";
const unsplash = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&h=${h}&auto=format&fit=crop`;

/**
 * Phase 05 — THE ART OF DINING. Configurable demonstration content:
 * experiences, sample menu and enquiry options. No prices, opening hours,
 * ratings or awards are claimed; add an optional `price` to a dish only
 * when a real property confirms it.
 */

export const diningIntro = {
  label: "The Art of Dining",
  heading: "Flavours of",
  headingSecond: "the island.",
  italicPhrase: "Moments to savour.",
  description:
    `From a slow breakfast by the ocean to a candlelit dinner beneath the stars, every meal at ${siteConfig.brand} is an invitation to discover the flavours of Sri Lanka.`,
  image: unsplash("1414235077428-338989a2e8c0", 1200, 1500),
  imageAlt:
    "Candlelit fine-dining table with wine glasses and a beautifully plated dish",
  imagePosition: "50% 55%",
  detailImage: unsplash("1509358271058-acd22cc93898", 1200, 800),
  detailAlt: "Ground island spices in spoons on a dark surface",
  detailPosition: "50% 50%",
  caption: "Candlelight, island spice and the ocean beyond.",
};

export type DiningAction =
  | { kind: "menu"; categoryId: string; label: string }
  | { kind: "enquiry"; experienceId: string; label: string };

export interface DiningExperience {
  id: string;
  number: string;
  name: string;
  category: string;
  phrase: string;
  description: string;
  highlights: string[];
  action: DiningAction;
  image: string;
  mobileImage: string;
  imageAlt: string;
  imagePosition: string;
  /** Optional grade so a dusk photograph reads as evening. */
  imageFilter?: string;
}

export const diningExperiences: DiningExperience[] = [
  {
    id: "morning-table",
    number: "01",
    name: "The Morning Table",
    category: "Breakfast by the Ocean",
    phrase: "A beautiful way to begin.",
    description:
      "Begin with fresh tropical fruit, warm hoppers, locally brewed Ceylon tea and the gentle sound of the ocean. Take your time. The morning is yours.",
    highlights: [
      "Seasonal tropical fruit",
      "Traditional Sri Lankan breakfast",
      "Freshly prepared hoppers",
      "Ceylon tea",
      "Poolside dining",
    ],
    action: { kind: "menu", categoryId: "breakfast", label: "View Breakfast Menu" },
    image: unsplash("1493770348161-369560ae357d", 1600, 1200),
    mobileImage: unsplash("1493770348161-369560ae357d", 1080, 1350),
    imageAlt: "Bright breakfast table with tropical fruit bowls, eggs and tea",
    imagePosition: "50% 45%",
  },
  {
    id: "island-flavours",
    number: "02",
    name: "Island Flavours",
    category: "Sri Lankan Cuisine",
    phrase: "An island on your plate.",
    description:
      "Discover the island through fragrant spices, coconut-rich curries, fresh coastal ingredients and recipes inspired by Sri Lankan home kitchens.",
    highlights: [
      "Traditional rice and curry",
      "Fresh coastal seafood",
      "Coconut sambol",
      "Local herbs and spices",
      "Seasonal vegetables",
    ],
    action: { kind: "menu", categoryId: "island-kitchen", label: "View Island Menu" },
    image: unsplash("1631452180519-c014fe946bc7", 1600, 1200),
    mobileImage: unsplash("1631452180519-c014fe946bc7", 1080, 1350),
    imageAlt: "Coconut curry served with fragrant rice and crisp papadum",
    imagePosition: "50% 55%",
  },
  {
    id: "dinner-under-the-stars",
    number: "03",
    name: "Dinner Under the Stars",
    category: "Private Dining",
    phrase: "An evening just for you.",
    description:
      "As daylight fades, settle into a private table illuminated by candlelight, with the ocean beyond and an evening that unfolds entirely at your pace.",
    highlights: [
      "Private dining setup",
      "Candlelit atmosphere",
      "Oceanfront setting",
      "Personalized dining enquiry",
      "Intimate evening experience",
    ],
    action: {
      kind: "enquiry",
      experienceId: "private-candlelit-dinner",
      label: "Enquire About Private Dining",
    },
    image: unsplash("1559339352-11d035aa65de", 1600, 1200),
    mobileImage: unsplash("1559339352-11d035aa65de", 1080, 1350),
    imageAlt: "Oceanfront dining terrace at dusk with tables facing the water",
    imagePosition: "50% 50%",
    imageFilter: "brightness(0.8) saturate(0.9)",
  },
];

export interface MenuDish {
  name: string;
  description: string;
  /** Optional; intentionally absent for the demonstration menu. */
  price?: string;
}

export interface MenuCategory {
  id: string;
  label: string;
  dishes: MenuDish[];
}

export const diningMenu = {
  title: "The Dining Collection",
  supporting:
    "A selection of island-inspired dishes and private dining experiences.",
  sampleNote: "Sample menu — dishes change with the season and the catch.",
  dietaryNote:
    "Please tell us about any dietary requirements when you enquire, and the kitchen will do its best to accommodate you.",
  categories: [
    {
      id: "breakfast",
      label: "Breakfast",
      dishes: [
        {
          name: "Traditional Egg Hoppers",
          description:
            "Crisp rice-flour hoppers with a soft egg centre, served with coconut sambol and seeni sambol.",
        },
        {
          name: "Tropical Fruit Selection",
          description:
            "A colourful selection of seasonal island fruit with fresh lime.",
        },
        {
          name: "Sri Lankan Milk Rice",
          description: "Coconut milk rice accompanied by traditional lunu miris.",
        },
        {
          name: "Coconut Pancakes",
          description:
            "Soft pancakes filled with sweet coconut and palm jaggery.",
        },
      ],
    },
    {
      id: "island-kitchen",
      label: "Island Kitchen",
      dishes: [
        {
          name: `${siteConfig.brand} Rice and Curry`,
          description:
            "A selection of seasonal vegetable curries, dhal, sambol and fragrant rice.",
        },
        {
          name: "Young Jackfruit Curry",
          description:
            "Slow-cooked young jackfruit with roasted spices and coconut milk.",
        },
        {
          name: "Traditional Chicken Curry",
          description:
            "Chicken prepared with curry leaves, cinnamon and aromatic Sri Lankan spices.",
        },
        {
          name: "Coconut Roti",
          description:
            "Freshly prepared flatbread with grated coconut and a selection of sambols.",
        },
      ],
    },
    {
      id: "from-the-ocean",
      label: "From the Ocean",
      dishes: [
        {
          name: "Grilled Catch of the Day",
          description:
            "Locally inspired grilled fish with lime, herbs and seasonal accompaniments.",
        },
        {
          name: "Coastal Prawn Curry",
          description:
            "Prawns prepared with coconut milk, curry leaves and coastal spices.",
        },
        {
          name: "Coconut Fish Curry",
          description:
            "A fragrant fish curry with coconut milk, turmeric and fresh local herbs.",
        },
      ],
    },
    {
      id: "something-sweet",
      label: "Something Sweet",
      dishes: [
        {
          name: "Watalappan",
          description:
            "A traditional coconut custard with palm jaggery and warming spices.",
        },
        {
          name: "Curd and Treacle",
          description: "Creamy curd finished with sweet kithul treacle.",
        },
        {
          name: "Tropical Sorbet",
          description: "A refreshing selection of seasonal fruit sorbets.",
        },
      ],
    },
    {
      id: "ceylon-tea",
      label: "Ceylon Tea",
      dishes: [
        {
          name: "Classic Ceylon Black Tea",
          description: "A comforting cup with a rich and balanced flavour.",
        },
        {
          name: "Cinnamon Tea",
          description: "A warm infusion of tea and fragrant cinnamon.",
        },
        {
          name: "Fresh Ginger Tea",
          description: "A refreshing combination of ginger and tea.",
        },
      ],
    },
  ] as MenuCategory[],
};

export const diningEnquiryOptions = [
  { id: "breakfast-by-the-ocean", label: "Breakfast by the Ocean" },
  { id: "island-flavours", label: "Island Flavours" },
  { id: "private-candlelit-dinner", label: "Private Candlelit Dinner" },
] as const;
