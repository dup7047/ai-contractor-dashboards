import { groupByMonth, obligationDateText, type Obligation } from "@/lib/obligations";

export function ObligationCalendar({ items }: { items: Obligation[] }) {
  return (
    <div data-testid="obligation-calendar" className="flex flex-col gap-3">
      {groupByMonth(items).map((g) => (
        <section key={g.month} aria-label={g.month}>
          <h3 className="text-sm font-bold text-teal-700">{g.month}</h3>
          <ul className="divide-y divide-border text-sm">
            {g.items.map((o) => (
              <li key={o.id} data-testid={`obligation-${o.id}`} className="flex flex-wrap justify-between gap-2 py-1.5">
                <span>{o.label}</span>
                <span className="text-muted">{obligationDateText(o)} · §{o.clauseId}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
