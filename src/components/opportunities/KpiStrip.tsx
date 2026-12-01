import type { ReactNode } from "react";
import "./opportunities.module.css";

export function KpiStrip({ items }: { items: { key: string; value: ReactNode; label: string; sub: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 shadow-[0_10px_28px_-14px_rgba(0,0,0,0.7)] sm:grid-cols-4">
      {items.map((k, i) => (
        <div key={k.key} data-testid={`kpi-${k.key}`} style={{ animationDelay: `${i * 50}ms` }} className={`bd-rise bg-[#111e38] px-4 py-3`}>
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-2xl font-bold tabular-nums tracking-tight text-white">{k.value}</span>{" "}
            <span className="text-sm font-semibold text-sky-200">{k.label}</span>
          </div>
          <div className="text-[11px] text-slate-400">{k.sub}</div>
        </div>
      ))}
    </div>
  );
}
