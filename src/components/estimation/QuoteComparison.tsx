"use client";

import { SecondaryButton, SolidButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
import { QUOTE_PACKAGE } from "@/data/quotes";
import { formatCurrency } from "@/lib/format";
import type { QuoteComparison as Cmp } from "@/lib/quotes";

export function QuoteComparison({ cmp, selectedId, onSelect }: { cmp: Cmp; selectedId: string | null; onSelect: (id: string) => void }) {
  return (
    <section aria-label="Supplier quote comparison" className="rounded-2xl border border-[#e5e7eb] bg-card p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_4px_14px_rgba(16,24,40,0.06)]">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-bold text-teal-700">{QUOTE_PACKAGE}</h2>
        <StatusPill tone="info">Simulated integration · sample quotes</StatusPill>
      </div>
      <p data-testid="quote-recommendation" className="mb-2 text-sm font-semibold">{cmp.recommendation}</p>
      <div role="region" aria-label="Supplier quotes" tabIndex={0} className="max-w-full overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Supplier quotes ranked by normalized price, then lead time</caption>
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              {["Rank", "Quote", "Supplier", "Price", "Normalized", "Lead time", "Scope notes", "Select"].map((h) => (
                <th key={h} scope="col" className="px-3 py-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cmp.ranked.map((q) => {
              const sel = selectedId === q.id;
              return (
                <tr key={q.id} data-testid={`quote-row-${q.id}`} className={`border-b border-border ${sel ? "bg-teal-50" : ""}`}>
                  <td className="px-3 py-2">{q.rank}</td>
                  <th scope="row" className="px-3 py-2">{q.id}</th>
                  <td className="px-3 py-2">{q.supplier}</td>
                  <td className="px-3 py-2">{formatCurrency(q.price)}</td>
                  <td className="px-3 py-2">
                    {formatCurrency(q.normalized)}
                    {q.adjustment > 0 && <span className="block text-xs text-muted">+{formatCurrency(q.adjustment)} missing scope</span>}
                  </td>
                  <td className="px-3 py-2">{q.leadDays} days</td>
                  <td className="px-3 py-2">
                    {q.scopeMismatch ? <strong className="text-amber-800">Scope mismatch: {q.notes}</strong> : q.notes}
                  </td>
                  <td className="px-3 py-2">
                    {sel ? (
                      <SolidButton data-testid={`quote-select-${q.id}`} aria-pressed="true" aria-label={`Quote ${q.id} selected`}>Selected</SolidButton>
                    ) : (
                      <SecondaryButton data-testid={`quote-select-${q.id}`} aria-pressed="false" onClick={() => onSelect(q.id)} aria-label={`Select quote ${q.id}`}>
                        Select quote
                      </SecondaryButton>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
