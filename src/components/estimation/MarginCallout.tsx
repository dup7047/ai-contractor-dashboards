import { formatPercent } from "@/lib/format";

export function MarginCallout({ markupPct, margin }: { markupPct: number; margin: number }) {
  return (
    <aside aria-label="Markup versus margin" className="rounded-lg border border-teal-700 bg-teal-50 p-3 text-sm">
      <p className="font-semibold text-ink">
        {formatPercent(markupPct)} markup on cost = {formatPercent(margin * 100, 1)} margin on bid price
      </p>
      <p className="mt-1 text-muted">Markup = profit ÷ cost. Margin = profit ÷ bid price. The same profit is a smaller percentage of the bid.</p>
    </aside>
  );
}
