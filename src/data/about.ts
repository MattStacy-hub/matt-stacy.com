import type { Photo } from "./home";

/** The About page's copy and photos, in page order. */

export const ABOUT_HERO: Photo = {
  src: "/images/about/matt-stacy-huayhuash.webp",
  width: 2560,
  height: 1703,
  alt: "Matt Stacy standing on a grassy ridge above a turquoise glacial lake in the Cordillera Huayhuash, Peru",
  title: "Huayhuash circuit, 2025",
  place: "Cordillera Huayhuash, Áncash",
  focus: "50% 82%",
};

export const PORTRAIT: Photo = {
  src: "/images/about/matt-stacy-portrait.webp",
  width: 1707,
  height: 2560,
  alt: "Portrait of Matt Stacy, adventure photographer, seated against a dark background",
  title: "Matt Stacy",
  place: "Cusco",
};

/** Essay opener, set in Fraunces. */
export const INTRO_OPENER =
  "I create visual stories for commercial brands, expedition teams, and athletes in far-out places that impact audiences.";

/** Who Matt is, in two short paragraphs, under the opener. */
export const ABOUT_BIO = [
  "I'm a photographer, filmmaker, and climber based in Cusco, Peru. I work with outdoor brands, expedition teams, and athletes across Peru and abroad, in English and Spanish.",
  "I came to Peru in June 2022 and climbed my first glaciated peak, Nevado Vallunaraju in the Cordillera Blanca. Before that, I photographed splitboarding in Utah, where a sunrise image from Lone Peak that I had planned and produced was featured in Backcountry Magazine's Photo Annual. I spent three years learning to lead ice climbs before I started bringing my camera on mountaineering expeditions in the Andes so that I could move with the climbing team on the rope and be a partner, not a passenger.",
];

/**
 * The facts a producer checks first, shown as a field sheet beside the
 * portrait. A value with several lines is a list; an href links the value.
 */
export interface Fact {
  term: string;
  value: string | string[];
  href?: string;
}

export const FIELD_SHEET: Fact[] = [
  { term: "Home base", value: "Cusco, Peru" },
  { term: "Where I work", value: "Across Peru, available globally" },
  {
    term: "Specialty",
    value: "Alpine climbing, trekking, expeditions, travel and lifestyle – anywhere rugged and beautiful",
  },
  { term: "Languages I speak", value: "English & Spanish" },
  { term: "Highest shoot", value: "Nevado Palcaraju – 6,274 meters" },
  { term: "Years of experience", value: "6+" },
  {
    term: "Certifications",
    value: [
      "Wilderness First Responder (NOLS, 2025)",
      "FAA Part 107 drone pilot",
      "DGAC drone certification, Peru · 300+ flight hours",
    ],
  },
  { term: "Published in", value: "Backcountry Magazine, 2025 Photo Annual" },
  {
    term: "Also",
    value: "Founder of Andes Adventure Visuals: Guided photo trips, trekking, and mountaineering in Peru",
    href: "https://www.andesadventurevisuals.com/?utm_source=matt-stacy.com&utm_medium=referral&utm_campaign=about",
  },
];
