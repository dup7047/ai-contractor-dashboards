import { COST_LINES, LINE_LABELS } from "@/data/rates";
import type { Estimate } from "@/lib/estimator";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { ChartIcon } from "./icons";
import "./estimation.css";

/** Illustrative blended crew rate (4-person crew, 8 h day). */
export const CREW_DAY_RATE = 1800;

export const LINE_COLORS = { materials: "#0f766e", labor: "#24405e", subcontractors: "#4f46e5", other: "#b45309" } as const;
const PROFIT = "#15803d";
const INK = "#16263d";

/** One profit %: profit as a share of total cost (= the markup %). "Other" is the overhead line; no separate Overhead label. */
export function summaryFigures(est: Estimate) {
  const direct = est.lines.materials + est.lines.labor + est.lines.subcontractors;
  const overhead = est.lines.other;
  const markup = overhead + est.profit;
  const pct = (v: number) => (est.cost ? (v / est.cost) * 100 : 0);
  return { direct, overhead, markup, overheadPct: pct(overhead), profitPct: pct(est.profit), markupPct: pct(markup), crewDays: est.lines.labor / CREW_DAY_RATE };
}

function polar(cx: number, cy: number, r: number, a: number) {
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}
function slicePath(cx: number, cy: number, r: number, r0: number, a0: number, a1: number) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  if (r0 === 0) return `M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${large} 1 ${x1} ${y1}Z`;
  const [x2, y2] = polar(cx, cy, r0, a1);
  const [x3, y3] = polar(cx, cy, r0, a0);
  return `M${x0} ${y0}A${r} ${r} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${large} 0 ${x3} ${y3}Z`;
}

interface Slice { label: string; value: number; color: string }

function Radial({ slices, r0, title }: { slices: Slice[]; r0: number; title: string }) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const live = slices.filter((s) => s.value > 0);
  let a = 0;
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={`${title}: ${slices.map((s) => `${s.label} ${formatCompactCurrency(s.value)}`).join(", ")}`} className="mx-auto h-32 w-32">
      {total > 0 &&
        live.map((s) => {
          const span = (s.value / total) * Math.PI * 2;
          const d = live.length === 1 ? `${slicePath(60, 60, 54, r0, 0, Math.PI)}${slicePath(60, 60, 54, r0, Math.PI, Math.PI * 2)}` : slicePath(60, 60, 54, r0, a, a + span);
          a += span;
          return <path key={s.label} d={d} fill={s.color} stroke="#fff" strokeWidth={1.5} />;
        })}
    </svg>
  );
}

function Legend({ items }: { items: Slice[] }) {
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-[11px] text-ink">
      {items.map((s) => (
        <li key={s.label} className="flex items-center gap-1">
          <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
          {s.label}
          <span className="tabular-nums text-muted">{formatCompactCurrency(s.value)}</span>
        </li>
      ))}
    </ul>
  );
}

function Tile({ title, children, delay }: { title: string; children: React.ReactNode; delay: string }) {
  return (
    <div className={`est-tile est-enter ${delay} flex flex-col p-3`}>
      <div className="flex-1">{children}</div>
      <h3 className="mt-2 text-center text-xs font-semibold text-ink">{title}</h3>
    </div>
  );
}

export function CostChart({ est }: { est: Estimate }) {
  const f = summaryFigures(est);
  const pie: Slice[] = [...COST_LINES.map((l) => ({ label: LINE_LABELS[l], value: est.lines[l], color: LINE_COLORS[l] })), { label: "Profit", value: est.profit, color: PROFIT }];
  const donut: Slice[] = [
    { label: "Cost", value: f.direct, color: LINE_COLORS.labor },
    { label: "Other", value: f.overhead, color: "#4ade80" },
    { label: "Profit", value: est.profit, color: "#f59e0b" },
  ];
  const max = Math.max(...COST_LINES.map((l) => est.lines[l]), 1);
  const chips: [string, string, string?][] = [
    ["Other", formatCurrency(f.overhead), `${f.overheadPct.toFixed(2)} %`],
    ["Profit (% of cost)", formatCurrency(est.profit), `${f.profitPct.toFixed(2)} %`],
    ["Other + profit", formatCurrency(f.markup), `${f.markupPct.toFixed(2)} %`],
    ["Direct cost (excl. Other)", formatCurrency(f.direct)],
    ["Total cost", formatCurrency(est.cost)],
    ["Total Price", formatCurrency(est.bid)],
    ["Crew Days", f.crewDays.toFixed(2)],
  ];
  return (
    <figure data-testid="est-chart" className="m-0">
      <figcaption className="mb-3 flex flex-wrap items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink">
        <ChartIcon /> Estimate Summary
        <span className="text-[11px] font-medium normal-case tracking-normal text-muted">Charts and chips update live; crew days illustrative</span>
      </figcaption>
      <div className="grid gap-3 sm:grid-cols-3">
        <Tile title="Item price representation" delay={"est-d1"}>
          <Radial slices={pie} r0={0} title="Item price representation" />
          <Legend items={pie} />
        </Tile>
        <Tile title="Markup to cost comparison" delay={"est-d2"}>
          <Radial slices={donut} r0={32} title="Markup to cost comparison" />
          <Legend items={donut} />
        </Tile>
        <Tile title="Cost summary by category" delay={"est-d3"}>
          <svg
            viewBox="0 0 160 120"
            role="img"
            aria-label={`Cost by category: ${COST_LINES.map((l) => `${LINE_LABELS[l]} ${formatCompactCurrency(est.lines[l])}`).join(", ")}`}
            className="mx-auto h-32 w-full max-w-[200px]"
          >
            <line x1="8" y1="92" x2="156" y2="92" stroke="#94a3b8" />
            {COST_LINES.map((l, i) => {
              const h = (est.lines[l] / max) * 70;
              const x = 14 + i * 36;
              return (
                <g key={l}>
                  <rect x={x} y={92 - h} width="26" height={h} rx="3" fill={LINE_COLORS[l]} />
                  <text x={x + 13} y={88 - h} textAnchor="middle" fontSize="8" fontWeight="600" fill={INK}>
                    {formatCompactCurrency(est.lines[l])}
                  </text>
                  <text x={x + 13} y="106" textAnchor="middle" fontSize="8" fill={INK}>
                    {l === "subcontractors" ? "Subs" : LINE_LABELS[l]}
                  </text>
                </g>
              );
            })}
          </svg>
        </Tile>
      </div>
      <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
        {chips.map(([label, value, pct]) => (
          <li key={label} className={"est-chip"}>
            {label}:
            <span className={"est-chipVal"}>{value}</span>
            {pct && <span className={"est-chipVal"}>{pct}</span>}
          </li>
        ))}
      </ul>
    </figure>
  );
}
