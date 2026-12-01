import type { SupplierQuote } from "@/data/quotes";
import { formatCurrency } from "./format";

export interface ComparedQuote extends SupplierQuote {
  adjustment: number;
  normalized: number;
  scopeMismatch: boolean;
  rank: number;
}

export interface QuoteComparison {
  ranked: ComparedQuote[];
  best: ComparedQuote;
  recommendation: string;
}

/** Normalizes for missing scope items, ranks by normalized price then lead time. */
export function compareQuotes(quotes: SupplierQuote[]): QuoteComparison {
  const withAdj = quotes.map((q) => {
    const adjustment = q.missing.reduce((s, m) => s + m.cost, 0);
    return { ...q, adjustment, normalized: q.price + adjustment, scopeMismatch: q.missing.length > 0, rank: 0 };
  });
  const ranked = withAdj
    .sort((a, b) => a.normalized - b.normalized || a.leadDays - b.leadDays || a.id.localeCompare(b.id))
    .map((q, i) => ({ ...q, rank: i + 1 }));
  const best = ranked[0];
  return {
    ranked,
    best,
    recommendation: `Supplier ${best.id}: ${formatCurrency(best.price)} / ${best.leadDays} days; verify equivalent scope.`,
  };
}
