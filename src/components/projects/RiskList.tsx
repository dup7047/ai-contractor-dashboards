import { SecondaryButton, SolidButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
import type { Risk } from "@/data/types";

export function RiskList({ risks, projectId, reviewed, inspectedId, onInspect, onReview }: { risks: Risk[]; projectId: string; reviewed: string[]; inspectedId: string | null; onInspect: (id: string) => void; onReview: (id: string) => void }) {
  return (
    <ul className="flex flex-col gap-2">
      {risks.map((r) => {
        const done = reviewed.includes(r.id);
        return (
          <li key={r.id} data-testid={`risk-item-${r.id}`} className={`rounded-xl border p-3 shadow-sm transition ${inspectedId === r.id ? "border-teal-700 bg-teal-50" : "border-[#e5e7eb] bg-white hover:shadow-md"}`}>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone={r.severity === "high" ? "danger" : r.severity === "low" ? "neutral" : "warn"}>{r.severity === "high" ? "High" : r.severity === "low" ? "Low" : "Medium"}</StatusPill>
              {r.projectId === projectId && <StatusPill tone="info">This project</StatusPill>}
              <span className="text-sm font-semibold text-ink">{r.title}</span>
              <span className="text-xs text-muted">{r.projectId}</span>
              <StatusPill tone={done ? "ok" : "neutral"}>{done ? "Reviewed" : "Needs review"}</StatusPill>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <SecondaryButton data-testid={`risk-inspect-${r.id}`} aria-expanded={inspectedId === r.id} onClick={() => onInspect(r.id)}>Inspect</SecondaryButton>
              <SolidButton data-testid={`risk-review-${r.id}`} disabled={done} onClick={() => onReview(r.id)}>{done ? "Reviewed" : "Mark reviewed"}</SolidButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
