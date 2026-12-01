import type { ReactNode } from "react";

export function KpiCard({ testId, value, label, sub, tone = "teal" }: { testId: string; value: ReactNode; label: string; sub?: string; tone?: "teal" | "red" }) {
  return (
    <div data-testid={testId} className="rounded-xl border border-border bg-card px-4 py-3 shadow-card transition-shadow hover:shadow-lift max-sm:px-3 max-sm:py-2">
      <div className={`text-sm font-semibold tabular-nums ${tone === "red" ? "text-red-700" : "text-teal-700"}`}>
        {value} {label}
      </div>
      {sub && <div className="text-xs text-muted">{sub}</div>}
    </div>
  );
}
