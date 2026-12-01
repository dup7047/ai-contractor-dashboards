import { COST_LINES, LINE_LABELS } from "@/data/rates";
import type { Estimate } from "@/lib/estimator";
import { formatCompactCurrency } from "@/lib/format";

// Teal / navy / slate / amber-free palette distinguished by label and pattern-free direct labels.
const FILLS = ["#0f766e", "#24405e", "#475569", "#6b7a8d"];

export function CostChart({ est }: { est: Estimate }) {
  const W = 600;
  const total = Math.max(est.bid, 1);
  const segs = COST_LINES.map((l, i) => {
    const before = COST_LINES.slice(0, i).reduce((sum, k) => sum + est.lines[k], 0);
    return { l, x: (before / total) * W, w: (est.lines[l] / total) * W, fill: FILLS[i] };
  });
  const profitW = (est.profit / total) * W;
  return (
    <figure data-testid="est-chart" className="m-0">
      <figcaption className="mb-1 text-sm font-semibold text-ink">Cost breakdown and bid (text equivalent: the cost table above)</figcaption>
      <svg viewBox="0 0 600 150" role="img" aria-label={`Bid ${formatCompactCurrency(est.bid)} = cost ${formatCompactCurrency(est.cost)} plus profit ${formatCompactCurrency(est.profit)}`} className="w-full max-w-[640px]">
        <text x="0" y="14" fontSize="12" fill="#16263d" fontWeight="600">Cost by line</text>
        {segs.map((s) => (
          <g key={s.l}>
            <rect x={s.x} y="20" width={Math.max(s.w, 0)} height="34" fill={s.fill} stroke="#fff" strokeWidth="1" />
            {s.w > 40 && (
              <text x={s.x + 6} y="41" fontSize="11" fill="#fff">
                {s.w > 130 ? `${LINE_LABELS[s.l]} ${formatCompactCurrency(est.lines[s.l])}` : formatCompactCurrency(est.lines[s.l])}
              </text>
            )}
          </g>
        ))}
        <text x="0" y="82" fontSize="12" fill="#16263d" fontWeight="600">Bid price</text>
        <rect x="0" y="88" width={(est.cost / total) * W} height="34" fill="#24405e" />
        <text x="6" y="109" fontSize="11" fill="#fff">Cost {formatCompactCurrency(est.cost)}</text>
        <rect x={(est.cost / total) * W} y="88" width={Math.max(profitW, 0)} height="34" fill="#fff" stroke="#0f766e" strokeWidth="2" />
        {profitW > 80 && (
          <text x={(est.cost / total) * W + 6} y="109" fontSize="11" fill="#0f766e" fontWeight="600">Profit {formatCompactCurrency(est.profit)}</text>
        )}
        <text x="0" y="144" fontSize="11" fill="#4a5b70">Bid {formatCompactCurrency(est.bid)}</text>
      </svg>
      <ul className="mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
        {COST_LINES.map((l, i) => (
          <li key={l}>
            <span aria-hidden="true" className="mr-1 inline-block h-2 w-2" style={{ background: FILLS[i] }} />
            {LINE_LABELS[l]}
          </li>
        ))}
      </ul>
    </figure>
  );
}
