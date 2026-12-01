import { EmptyState } from "@/components/ui/EmptyState";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import type { Finding } from "@/lib/contract";
import { FindingCard } from "./FindingCard";

export const STAGES = ["Ingest", "Extract", "Cite"];

export function AnalysisPanel({ analyzed, stage, findings, actions, onSource }: { analyzed: boolean; stage: number | null; findings: Finding[]; actions: string[]; onSource: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <SimulatedBadge />
        <p data-testid="analysis-progress" role="status" aria-live="polite" className="text-sm font-medium text-ink">
          {stage !== null ? `Analyzing… ${STAGES.map((s, i) => (i === stage ? `[${s}]` : s)).join(" → ")}` : analyzed ? `Analysis complete · ${findings.length} findings with citations` : "Not analyzed yet"}
        </p>
      </div>
      {!analyzed ? (
        <EmptyState title="No analysis yet">Select “Analyze agreement” to extract findings with citations.</EmptyState>
      ) : findings.length === 0 ? (
        <EmptyState title="No findings">Not found in the agreement: no recognizable clauses.</EmptyState>
      ) : (
        <>
          <ul className="flex flex-col gap-3">{findings.map((f) => <FindingCard key={f.id} finding={f} onSource={onSource} />)}</ul>
          {actions.length > 0 && (
            <div className="rounded-xl bg-slate-50 p-3">
              <h3 className="text-sm font-bold text-teal-800">Recommended actions</h3>
              <ul className="mt-1 list-disc pl-5 text-sm text-ink">{actions.map((a) => <li key={a}>{a}</li>)}</ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
