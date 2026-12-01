import type { Opportunity } from "@/data/types";
import { formatDate } from "@/lib/demoDate";
import { formatCurrency } from "@/lib/format";
import { effectiveStage, recommendBid, type BidVerdict } from "@/lib/opportunities";
import { isInboundOpportunityId } from "@/lib/inboundOpportunity";
import { Pill } from "./Pill";
import { dark, fitLabel, valueLabel } from "./crm";
import "./opportunities.module.css";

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
    <div className={`hidden md:block ${dark.panel} p-3`}>
      <h3 className="mb-2 px-1 text-sm font-bold text-white">Ranked opportunities</h3>
      <div role="region" aria-label="Ranked opportunities" tabIndex={0} className={`bd-scroll max-h-[28rem] max-w-full overflow-auto rounded-lg`}>
        <table className="w-full text-left text-xs text-slate-200">
          <caption className="sr-only">Opportunities ranked by fit, then bid deadline</caption>
          <thead className="sticky top-0 bg-[#16243f]">
            <tr className="text-[11px] uppercase tracking-wide text-slate-300">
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
                <tr key={o.id} data-testid={`opp-row-${o.id}`} className={`border-t border-white/10 transition-colors hover:bg-white/5 ${sel ? "bg-sky-500/10" : ""}`}>
                  <td className="px-3 py-2 tabular-nums text-slate-300">{i + 1}</td>
                  <th scope="row" className="px-3 py-2 font-medium">
                    <button type="button" aria-pressed={sel} onClick={() => onSelect(o.id)} className="text-left font-semibold text-sky-300 underline-offset-2 hover:underline">
                      {o.title}
                    </button>
                    {isInboundOpportunityId(o.id) && <span data-testid={`inbound-badge-${o.id}`} className="ml-2"><Pill tone="ok">Inbound</Pill></span>}
                    {o.linkedProjectId === activeProjectId && !isInboundOpportunityId(o.id) && <span className="ml-2"><Pill tone="info">Active project</Pill></span>}
                    {decisions[o.id] && <span className="ml-2"><Pill tone={decisions[o.id] === "approved" ? "ok" : "danger"}>{cap(decisions[o.id])}</Pill></span>}
                  </th>
                  <td className="px-3 py-2">{o.type}</td>
                  <td className="px-3 py-2">{o.neighborhood}, {o.region}</td>
                  <td className="px-3 py-2 tabular-nums">{valueLabel(o.value, formatCurrency)}</td>
                  <td className="px-3 py-2 font-semibold tabular-nums text-white">{fitLabel(o.fitScore)}</td>
                  <td className="whitespace-nowrap px-3 py-2">{formatDate(o.deadline)}</td>
                  <td className="px-3 py-2">{cap(effectiveStage(o, decisions))}</td>
                  <td className="px-3 py-2">{decisions[o.id] === "rejected" ? <Pill tone="danger">Rejected</Pill> : <Pill tone={TONE[rec.verdict]}>{rec.verdict}</Pill>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
