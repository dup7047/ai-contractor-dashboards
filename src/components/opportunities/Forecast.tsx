import type { Opportunity } from "@/data/types";
import { formatCompactCurrency } from "@/lib/format";
import "./opportunities.module.css";
import { dark } from "./crm";


/** Cumulative pipeline value by bid month: total pipeline and fit-weighted expected value. */
export function Forecast({ rows }: { rows: Opportunity[] }) {
  const keys = [...new Set(rows.map((o) => o.deadline.slice(0, 7)))].sort();
  const months = keys.length ? keys : [];
  const pts = months.reduce<{ m: string; total: number; weighted: number }[]>((acc, m) => {
    const chunk = rows.filter((x) => x.deadline.startsWith(m));
    const prev = acc.at(-1);
    acc.push({
      m,
      total: (prev?.total ?? 0) + chunk.reduce((s, o) => s + o.value, 0),
      weighted: (prev?.weighted ?? 0) + chunk.reduce((s, o) => s + (o.value * o.fitScore) / 100, 0),
    });
    return acc;
  }, []);
  const W = 640, H = 190, L = 48, R = 16, T = 14, B = 28;
  const max = Math.max(1, ...pts.map((p) => p.total));
  const x = (i: number) => L + (pts.length < 2 ? (W - L - R) / 2 : (i * (W - L - R)) / (pts.length - 1));
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const line = (k: "total" | "weighted") => pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p[k]).toFixed(1)}`).join(" ");
  const area = pts.length ? `${line("weighted")} L${x(pts.length - 1)} ${H - B} L${x(0)} ${H - B}Z` : "";
  const mon = (m: string) => new Date(`${m}-15T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return (
    <section aria-label="Pipeline value forecast" className={`${dark.panel} bd-rise p-4`} style={{ animationDelay: "200ms" }}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-white">Pipeline value forecast</h2>
          <p className="text-xs text-slate-400">Cumulative by bid deadline month · simulated from sample data</p>
        </div>
        <ul className="flex gap-2 text-[11px] font-semibold text-slate-200">
          <li className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1"><span className="h-2 w-2 rounded-full bg-sky-400" />Total pipeline</li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1"><span className="h-2 w-2 rounded-full bg-violet-400" />Expected (fit-weighted)</li>
        </ul>
      </div>
      <div role="region" aria-label="Pipeline forecast chart, scrollable" tabIndex={0} className={`bd-scroll max-w-full overflow-x-auto rounded-lg`}>
        {pts.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">No opportunities to forecast.</p>
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[480px]" role="img" aria-label={`Cumulative pipeline reaches ${formatCompactCurrency(pts[pts.length - 1].total)}, fit-weighted ${formatCompactCurrency(pts[pts.length - 1].weighted)}`}>
            <defs>
              <linearGradient id="bd-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#a78bfa" stopOpacity="0.35" />
                <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <line x1={L} x2={W - R} y1={y(max * f)} y2={y(max * f)} stroke="rgba(255,255,255,0.08)" />
                <text x={L - 6} y={y(max * f) + 3} textAnchor="end" fontSize="10" fill="#94a3b8" className="tabular-nums">{formatCompactCurrency(max * f)}</text>
              </g>
            ))}
            <path d={area} fill="url(#bd-area)" />
            <path d={line("total")} pathLength={1} className="bd-draw" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={line("weighted")} pathLength={1} className="bd-draw" fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {pts.map((p, i) => (
              <g key={p.m}>
                <circle cx={x(i)} cy={y(p.total)} r="3.5" fill="#38bdf8" stroke="#0b1427" strokeWidth="1.5" />
                <circle cx={x(i)} cy={y(p.weighted)} r="3.5" fill="#a78bfa" stroke="#0b1427" strokeWidth="1.5" />
                <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#cbd5e1">{mon(p.m)}</text>
              </g>
            ))}
          </svg>
        )}
      </div>
    </section>
  );
}
