import { StatusPill } from "@/components/ui/StatusPill";
import type { Opportunity } from "@/data/types";
import { formatDate } from "@/lib/demoDate";
import { formatCurrency } from "@/lib/format";
import { recommendBid } from "@/lib/opportunities";

export function OpportunityCards({ rows, selectedId, decisions, onSelect }: { rows: Opportunity[]; selectedId: string; decisions: Record<string, "approved" | "rejected">; onSelect: (id: string) => void }) {
  return (
    <ul className="space-y-2 md:hidden" aria-label="Ranked opportunities">
      {rows.map((o, i) => {
        const rec = recommendBid(o);
        const sel = o.id === selectedId;
        return (
          <li key={o.id} data-testid={`opp-card-${o.id}`} className={`rounded-lg border p-3 ${sel ? "border-teal-700 bg-teal-50" : "border-border bg-card"}`}>
            <button type="button" aria-pressed={sel} onClick={() => onSelect(o.id)} className="text-left font-semibold text-teal-700">
              {i + 1}. {o.title}
            </button>
            <p className="text-xs text-muted">{o.type} · {o.neighborhood}, {o.region}</p>
            <p className="mt-1 text-sm">
              {formatCurrency(o.value)} · <strong>{o.fitScore}% fit</strong> · due {formatDate(o.deadline)}
            </p>
            <div className="mt-1 flex flex-wrap gap-2">
              <StatusPill tone={rec.verdict === "Bid" ? "ok" : rec.verdict === "Review" ? "warn" : "neutral"}>{rec.verdict}</StatusPill>
              {decisions[o.id] && <StatusPill tone={decisions[o.id] === "approved" ? "ok" : "danger"}>{decisions[o.id] === "approved" ? "Approved" : "Rejected"}</StatusPill>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
