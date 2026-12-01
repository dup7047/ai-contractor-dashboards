import { StatusPill } from "@/components/ui/StatusPill";
import type { Opportunity } from "@/data/types";
import { formatDate } from "@/lib/demoDate";
import { formatCurrency } from "@/lib/format";
import { effectiveStage, recommendBid, type BidVerdict } from "@/lib/opportunities";

const TONE: Record<BidVerdict, "ok" | "warn" | "neutral"> = { Bid: "ok", Review: "warn", "No-bid": "neutral" };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

interface Props {
  rows: Opportunity[];
  selectedId: string;
  decisions: Record<string, "approved" | "rejected">;
  activeProjectId: string;
  onSelect: (id: string) => void;
}

export function OpportunityTable({ rows, selectedId, decisions, activeProjectId, onSelect }: Props) {
  return (
    <div className="hidden md:block">
      <div role="region" aria-label="Ranked opportunities" tabIndex={0} className="max-w-full overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Opportunities ranked by fit, then bid deadline</caption>
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              {["Rank", "Opportunity", "Type", "Location", "Value", "Fit", "Bid deadline", "Stage", "Recommendation"].map((h) => (
                <th key={h} scope="col" className="px-3 py-2 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((o, i) => {
              const sel = o.id === selectedId;
              const rec = recommendBid(o);
              return (
                <tr key={o.id} data-testid={`opp-row-${o.id}`} className={`border-b border-border ${sel ? "bg-teal-50" : ""}`}>
                  <td className="px-3 py-2">{i + 1}</td>
                  <th scope="row" className="px-3 py-2 font-medium">
                    <button type="button" aria-pressed={sel} onClick={() => onSelect(o.id)} className="text-left font-semibold text-teal-700 underline-offset-2 hover:underline">
                      {o.title}
                    </button>
                    {o.linkedProjectId === activeProjectId && <span className="ml-2"><StatusPill tone="info">Active project</StatusPill></span>}
                    {decisions[o.id] && <span className="ml-2"><StatusPill tone={decisions[o.id] === "approved" ? "ok" : "danger"}>{cap(decisions[o.id])}</StatusPill></span>}
                  </th>
                  <td className="px-3 py-2">{o.type}</td>
                  <td className="px-3 py-2">{o.neighborhood}, {o.region}</td>
                  <td className="px-3 py-2">{formatCurrency(o.value)}</td>
                  <td className="px-3 py-2 font-semibold">{o.fitScore}%</td>
                  <td className="whitespace-nowrap px-3 py-2">{formatDate(o.deadline)}</td>
                  <td className="px-3 py-2">{cap(effectiveStage(o, decisions))}</td>
                  <td className="px-3 py-2"><StatusPill tone={TONE[rec.verdict]}>{rec.verdict}</StatusPill></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
