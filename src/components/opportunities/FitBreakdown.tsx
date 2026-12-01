import type { Opportunity } from "@/data/types";
import { fitLabel } from "./crm";
import "./opportunities.module.css";

const ROWS: { key: keyof Opportunity["fitFactors"]; label: string; max: number }[] = [
  { key: "sector", label: "Sector experience", max: 40 },
  { key: "location", label: "Location", max: 25 },
  { key: "size", label: "Size fit", max: 20 },
  { key: "timeline", label: "Timeline", max: 15 },
];

export function FitBreakdown({ opp }: { opp: Opportunity }) {
  return (
    <div>
      <p className="text-sm text-slate-300">
        Relevance score: <strong data-testid="opp-fit-score" className="text-xl tabular-nums text-teal-300">{fitLabel(opp.fitScore)}</strong>
      </p>
      <ul className="mt-2 space-y-1.5">
        {ROWS.map((r) => (
          <li key={r.key} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-2 text-xs text-slate-200">
            <span>{r.label}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              <span className={`bd-grow block h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-400`} style={{ width: `${(opp.fitFactors[r.key] / r.max) * 100}%` }} />
            </span>
            <span className="text-right tabular-nums">
              {opp.fitFactors[r.key]}/{r.max}
            </span>
          </li>
        ))}
      </ul>
      <ul data-testid="opp-fit-rationale" className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-300">
        {opp.rationale.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
