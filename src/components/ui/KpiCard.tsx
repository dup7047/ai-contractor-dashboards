import type { ReactNode } from "react";

export function KpiCard({ testId, value, label, sub, tone = "teal" }: { testId: string; value: ReactNode; label: string; sub?: string; tone?: "teal" | "red" }) {
  return (
    <div data-testid={testId} className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
      <div className={`text-2xl font-bold ${tone === "red" ? "text-red-700" : "text-teal-700"}`}>{value}</div>
      <div className="text-sm text-muted">{label}</div>
      {sub && <div className="text-xs text-muted">{sub}</div>}
    </div>
  );
}
