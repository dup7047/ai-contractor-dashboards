import type { Risk } from "@/data/types";

export function RiskDetail({ risk }: { risk: Risk | null }) {
  return (
    <div data-testid="risk-detail" aria-live="polite" className="rounded-xl border border-[#e5e7eb] bg-slate-50 p-3 text-sm">
      {!risk ? (
        <p className="text-muted">Select “Inspect” on a risk to see evidence, affected tasks and the suggested action.</p>
      ) : (
        <>
          <h4 className="font-semibold text-ink">{risk.title} · {risk.projectId}</h4>
          <h5 className="mt-2 text-xs font-semibold text-muted">Evidence</h5>
          <ul className="list-disc pl-5">{risk.evidence.map((e) => <li key={e}>{e}</li>)}</ul>
          <h5 className="mt-2 text-xs font-semibold text-muted">Affected tasks</h5>
          <p>{risk.affectedTasks.join(", ")}</p>
          <h5 className="mt-2 text-xs font-semibold text-muted">Suggested action</h5>
          <p>{risk.suggestedAction}</p>
        </>
      )}
    </div>
  );
}
