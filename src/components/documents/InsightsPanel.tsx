import s from "./documents.module.css";
import type { Finding } from "@/lib/contract";
import { MissingFacts } from "./MissingFacts";
import { ArrowRightIcon } from "./icons";
import { riskScore } from "./insights";

const card = "rounded-xl border border-[#e5e7eb] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,.05)]";
const eyebrow = "text-[10px] font-bold uppercase tracking-wider text-slate-600";

export function InsightsPanel({ analyzed, findings, counts, facts, onSource }: { analyzed: boolean; findings: Finding[]; counts: { high: number; med: number; low: number }; facts: string[]; onSource: (id: string) => void }) {
  if (!analyzed) {
    return <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-700">Run “Analyze agreement” to see the risk score, clause distribution and top issues.</p>;
  }
  const { score, label, favor } = riskScore(findings);
  const total = counts.high + counts.med + counts.low || 1;
  const R = 34, C = 2 * Math.PI * R;
  const color = label === "High" ? "#b91c1c" : label === "Medium" ? "#b45309" : "#0f766e";
  const top = [...findings].sort((a, b) => ["high", "deadline", "medium", "info"].indexOf(a.severity) - ["high", "deadline", "medium", "info"].indexOf(b.severity)).slice(0, 4);
  const pos = 50 + favor / 2;
  return (
    <div className={`flex flex-col gap-3 ${s.rise}`}>
      <div className={card}>
        <div className="flex items-center gap-4">
          <div className="relative h-[84px] w-[84px] shrink-0" role="img" aria-label={`Overall risk ${score} out of 100, ${label}`}>
            <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="42" cy="42" r={R} fill="none" stroke="#e5e7eb" strokeWidth="7" />
              <circle cx="42" cy="42" r={R} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(score / 100) * C} ${C}`} />
            </svg>
            <div className="absolute inset-0 grid place-content-center text-center"><span className="text-2xl font-bold leading-none tabular-nums text-ink">{score}</span><span className="text-[10px] text-slate-600">/100</span></div>
          </div>
          <div>
            <p className={eyebrow}>Overall risk</p>
            <p data-testid="risk-label" className="font-serif text-xl font-bold" style={{ color }}>{label}</p>
            <p className="text-xs text-slate-700">Construction Agreement (fictional): delay damages and change-notice deadlines drive exposure.</p>
          </div>
        </div>
        <div className="mt-3 border-t border-[#e5e7eb] pt-3">
          <p className={`${eyebrow} flex justify-between`}><span>Clause distribution</span><span className="tabular-nums">{counts.high + counts.med + counts.low} flagged</span></p>
          <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-slate-200" role="img" aria-label={`${counts.high} high, ${counts.med} medium, ${counts.low} low`}>
            <span className="bg-red-600" style={{ width: `${(counts.high / total) * 100}%` }} />
            <span className="bg-amber-500" style={{ width: `${(counts.med / total) * 100}%` }} />
            <span className="bg-green-600" style={{ width: `${(counts.low / total) * 100}%` }} />
          </div>
          <p className="mt-1.5 flex gap-3 text-[11px] text-slate-700">
            <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-red-600" />{counts.high} high</span>
            <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-amber-500" />{counts.med} med</span>
            <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-green-600" />{counts.low} low</span>
          </p>
        </div>
      </div>
      <div className={card}>
        <p className={`${eyebrow} flex justify-between`}><span>Who does this favor?</span><span className="tabular-nums text-ink">{favor}</span></p>
        <div className="relative mt-3 h-1.5 rounded-full bg-gradient-to-r from-red-500 via-yellow-400 to-green-600" role="img" aria-label={`Favor score ${favor}: ${favor < 0 ? "slightly favors counterparty" : "balanced"}`}>
          <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-white shadow" style={{ left: `${pos}%` }} />
        </div>
        <p className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-600"><span>Counterparty</span><span>Balanced</span><span>You</span></p>
        <p className="mt-1 text-xs font-semibold text-ink">{favor < 0 ? "Slightly favors counterparty" : "Balanced"}</p>
      </div>
      <div className={card}>
        <h3 className="mb-2 text-xs font-bold text-ink">Top issues</h3>
        <ol className="flex flex-col divide-y divide-[#e5e7eb]">
          {top.map((f, i) => (
            <li key={f.id} className="flex gap-2 py-2 first:pt-0 last:pb-0">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-red-300 bg-red-50 text-[10px] font-bold text-red-800">{i + 1}</span>
              <span className="text-xs text-ink">{f.title}{" "}
                <button type="button" onClick={() => onSource(f.clauseId)} className="inline-flex items-center gap-0.5 rounded font-semibold text-teal-800 underline-offset-2 hover:underline">§{f.clauseId}<ArrowRightIcon /></button>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className={card}>
        <h3 className="mb-2 flex justify-between text-xs font-bold text-ink"><span>Missing</span><span className="font-normal text-slate-600">{facts.length} expected</span></h3>
        <MissingFacts facts={facts} />
      </div>
    </div>
  );
}
