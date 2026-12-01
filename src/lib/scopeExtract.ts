import type { Finish } from "@/data/types";

export interface ExtractedScope {
  sqft: number | null;
  projectType: string | null;
  finish: Finish | null;
}

export function extractScope(text: string): ExtractedScope {
  const sq = text.match(/([\d][\d,]*)\s*(?:sq\.?\s*ft\.?|square\s*(?:feet|foot)|sf\b)/i);
  const sqft = sq ? parseInt(sq[1].replace(/,/g, ""), 10) : null;

  let projectType: string | null = null;
  if (/\boffice\b|\bcommercial\b/i.test(text)) projectType = "Commercial office renovation";
  else if (/\bretail\b|\bstore\b|\bshowroom\b/i.test(text)) projectType = "Retail fit-out";
  else if (/\bresidential\b|\bhome\b|\bhouse\b|\bbrownstone\b|\bapartment\b/i.test(text)) projectType = "Residential renovation";

  let finish: Finish | null = null;
  if (/\bluxury\b|\bhigh-end\b/i.test(text)) finish = "luxury";
  else if (/\bpremium\b|\bupscale\b/i.test(text)) finish = "premium";
  else if (/\bstandard\b/i.test(text)) finish = "standard";

  return { sqft, projectType, finish };
}
