import type { CostLine, Finish } from "./types";

export const COST_LINES: CostLine[] = ["materials", "labor", "subcontractors", "other"];

export const LINE_LABELS: Record<CostLine, string> = {
  materials: "Materials",
  labor: "Labor",
  subcontractors: "Subcontractors",
  other: "Other",
};

/** Standard $/sf base rates. */
export const BASE_RATES: Record<CostLine, number> = { materials: 35, labor: 40, subcontractors: 20, other: 5 };

/** Per-line finish multipliers. */
export const FINISH_MULTIPLIERS: Record<Finish, Record<CostLine, number>> = {
  standard: { materials: 1, labor: 1, subcontractors: 1, other: 1 },
  premium: { materials: 1.4, labor: 1.15, subcontractors: 1.25, other: 1.2 },
  luxury: { materials: 2, labor: 1.4, subcontractors: 1.6, other: 1.4 },
};

export const FINISH_LABELS: Record<Finish, string> = { standard: "Standard", premium: "Premium", luxury: "Luxury" };

export const PROJECT_TYPES = ["Commercial office renovation", "Retail fit-out", "Showroom refresh", "Residential renovation"] as const;

export const RATES_NOTE = "Illustrative rates, not a quote";

/** Effective $/sf for a line at a finish (rounded to cents to avoid float noise). */
export function rateFor(line: CostLine, finish: Finish): number {
  return Math.round(BASE_RATES[line] * FINISH_MULTIPLIERS[finish][line] * 100) / 100;
}
