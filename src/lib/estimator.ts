import { BASE_RATES, COST_LINES, FINISH_MULTIPLIERS } from "@/data/rates";
import type { CostLine, Finish } from "@/data/types";

export type Lines = Record<CostLine, number>;

export interface Estimate {
  lines: Lines;
  cost: number;
  bid: number;
  profit: number;
  /** profit / bid, as a fraction (0.1304 = 13.04%). */
  margin: number;
}

/** line = round(sqft x rate x finish multiplier), unless overridden. */
export function computeLines(sqft: number, finish: Finish, overrides: Partial<Record<CostLine, number>> = {}): Lines {
  const out = {} as Lines;
  for (const l of COST_LINES) {
    const o = overrides[l];
    out[l] = o !== undefined ? Math.round(o) : Math.round(sqft * BASE_RATES[l] * FINISH_MULTIPLIERS[finish][l]);
  }
  return out;
}

export function computeEstimate(
  sqft: number,
  finish: Finish,
  markupPct: number,
  overrides: Partial<Record<CostLine, number>> = {},
): Estimate {
  const lines = computeLines(sqft, finish, overrides);
  const cost = COST_LINES.reduce((s, l) => s + lines[l], 0);
  const bid = Math.round((cost * (100 + markupPct)) / 100);
  const profit = bid - cost;
  return { lines, cost, bid, profit, margin: bid === 0 ? 0 : profit / bid };
}

/** Markup on cost (percent) -> margin on price (percent), e.g. 15 -> 13.04. */
export function markupToMargin(markupPct: number): number {
  return (markupPct / (100 + markupPct)) * 100;
}
