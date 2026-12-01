import { formatCurrency } from "@/lib/format";

/** Two-bar SVG comparison of annual productivity value vs annual fee, with direct labels. */
export function RoiChart({ value, fee }: { value: number; fee: number }) {
  const max = Math.max(value, fee, 1);
  const bars = [
    { label: "Annual productivity value", amount: value, fill: "#0f766e" },
    { label: "Annual fee", amount: fee, fill: "#24405e" },
  ];
  return (
    <figure data-testid="roi-chart" className="m-0">
      <svg viewBox="0 0 400 120" role="img" aria-label={`Bar comparison: productivity value ${formatCurrency(value)} versus annual fee ${formatCurrency(fee)}`} className="w-full">
        {bars.map((b, i) => {
          const w = Math.max(2, (b.amount / max) * 380);
          return (
            <g key={b.label} transform={`translate(0 ${i * 58})`}>
              <text x="0" y="14" fontSize="12" fontWeight="600" fill="#16263d">{b.label}</text>
              <rect x="0" y="20" width={w} height="26" rx="4" fill={b.fill} />
              <text x={w > 150 ? w - 8 : w + 8} y="38" fontSize="12" fontWeight="700" textAnchor={w > 150 ? "end" : "start"} fill={w > 150 ? "#ffffff" : "#16263d"}>
                {formatCurrency(b.amount)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        Annual productivity value {formatCurrency(value)}; annual fee {formatCurrency(fee)}.
      </figcaption>
    </figure>
  );
}
