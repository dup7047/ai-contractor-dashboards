import type { ReactNode } from "react";
import css from "./opportunities.module.css";

export function KpiStrip({ items }: { items: { key: string; value: ReactNode; label: string; sub: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 shadow-[0_10px_28px_-14px_rgba(0,0,0,0.7)] sm:grid-cols-4">
      {items.map((k, i) => (
        <div key={k.key} data-testid={`kpi-${k.key}`} style={{ animationDelay: `${i * 50}ms` }} className={`${css.rise} bg-[#111e38] px-4 py-3`}>
          <div className="text-2xl font-bold tabular-nums text-teal-300">{k.value}</div>
          <div className="text-xs font-semibold text-white">{k.label}</div>
          <div className="text-[11px] text-slate-400">{k.sub}</div>
        </div>
      ))}
    </div>
  );
}
