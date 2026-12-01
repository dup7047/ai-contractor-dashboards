import type { Opportunity } from "@/data/types";
import { formatDate } from "@/lib/demoDate";
import { fitLabel, valueLabel } from "./crm";
import { formatCurrency } from "@/lib/format";
import { recommendBid } from "@/lib/opportunities";
import { Pill } from "./Pill";

export function OpportunityCards({ rows, selectedId, decisions, onSelect }: { rows: Opportunity[]; selectedId: string; decisions: Record<string, "approved" | "rejected">; onSelect: (id: string) => void }) {
  return (
    <ul className="space-y-2 md:hidden" aria-label="Ranked opportunities">
      {rows.map((o, i) => {
        const rec = recommendBid(o);
        const sel = o.id === selectedId;
        return (
          <li key={o.id} data-testid={`opp-card-${o.id}`} className={`rounded-xl border p-3 shadow-md ${sel ? "border-sky-400/70 bg-sky-500/10" : "border-white/10 bg-[#15233f]"}`}>
            <button type="button" aria-pressed={sel} onClick={() => onSelect(o.id)} className="text-left text-sm font-semibold text-sky-300">
              {i + 1}. {o.title}
            </button>
            <p className="text-xs text-slate-400">{o.type} · {o.neighborhood}, {o.region}</p>
            <p className="mt-1 text-sm text-slate-200">
              <span className="tabular-nums">{valueLabel(o.value, formatCurrency)}</span> · <strong className="text-white">{fitLabel(o.fitScore, "% fit")}</strong> · due {formatDate(o.deadline)}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {decisions[o.id] !== "rejected" && <Pill tone={rec.verdict === "Bid" ? "ok" : rec.verdict === "Review" ? "warn" : "neutral"}>{rec.verdict}</Pill>}
              {decisions[o.id] && <Pill tone={decisions[o.id] === "approved" ? "ok" : "danger"}>{decisions[o.id] === "approved" ? "Approved" : "Rejected"}</Pill>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
