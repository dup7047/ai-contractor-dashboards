import type { Opportunity } from "@/data/types";

const ROWS: { key: keyof Opportunity["fitFactors"]; label: string; max: number }[] = [
  { key: "sector", label: "Sector experience", max: 40 },
  { key: "location", label: "Location", max: 25 },
  { key: "size", label: "Size fit", max: 20 },
  { key: "timeline", label: "Timeline", max: 15 },
];

export function FitBreakdown({ opp }: { opp: Opportunity }) {
  return (
    <div>
      <p className="text-sm">
        Relevance score: <strong data-testid="opp-fit-score" className="text-lg text-teal-700">{opp.fitScore}%</strong>
      </p>
      <ul className="mt-2 space-y-1">
        {ROWS.map((r) => (
          <li key={r.key} className="grid grid-cols-[9rem_1fr_3.5rem] items-center gap-2 text-sm">
            <span>{r.label}</span>
            <span className="h-2 rounded bg-slate-200" aria-hidden="true">
              <span className="block h-2 rounded bg-teal-700" style={{ width: `${(opp.fitFactors[r.key] / r.max) * 100}%` }} />
            </span>
            <span className="text-right tabular-nums">
              {opp.fitFactors[r.key]}/{r.max}
            </span>
          </li>
        ))}
      </ul>
      <ul data-testid="opp-fit-rationale" className="mt-3 list-disc space-y-1 pl-5 text-sm">
        {opp.rationale.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
