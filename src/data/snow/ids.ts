/**
 * The lessons' names in the order of the run, and nothing else: scripts in the browser need only
 * these, and course.ts would bring every text of the course along (a test keeps the two alike).
 */
export const SNOW_IDS: readonly string[] = [
  "gear",
  "protection",
  "rules",
  "emergency",
  "stance",
  "fall",
  "get-up",
  "skate",
  "straight",
  "slip-heel",
  "slip-toe",
  "leaf-heel",
  "leaf-toe",
  "traverse",
  "chairlift",
  "draglift",
  "glide",
  "turn-heel",
  "turn-toe",
  "edge-catch",
  "link",
  "shape",
  "steeper",
  "snow",
  "flats",
  "switch",
  "carve",
];

export const lessonHref = (id: string): string => `/training/snow/${id}/`;
