/** The single external base URL in the codebase: the live website demos. */
export const WEBSITES_BASE_URL = "https://dup7047.github.io/bmtech-contractor-demos/";

export interface WebsiteConcept {
  id: string;
  number: string;
  concept: string;
  slug: string;
  href: string;
  thumb: string;
}

const concepts: [string, string][] = [
  ["Personal Portfolio", "portfolio"],
  ["Commercial Contractor", "commercial"],
  ["Luxury Residential", "luxury"],
  ["AI-Powered Contractor", "ai"],
  ["Construction Client Portal", "portal"],
];

export const websites: WebsiteConcept[] = concepts.map(([concept, slug], i) => ({
  id: `0${i + 1}`,
  number: `WEBSITE 0${i + 1}`,
  concept,
  slug,
  href: `${WEBSITES_BASE_URL}${slug}/`,
  thumb: `/images/websites/website-0${i + 1}-${slug}.webp`,
}));
