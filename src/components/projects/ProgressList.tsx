"use client";

import { projectById } from "@/data/projects";
import { applyProgressToReport } from "@/lib/siteReport";
import { select } from "@/lib/demoStore";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useDemo } from "@/state/DemoStateProvider";
import type { ProjectId } from "@/state/types";

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v) || 0));

export function ProgressList({ projectId }: { projectId: string }) {
  const { state, dispatch } = useDemo();
  const p = projectById(projectId);
  const pm = state.projects[projectId as ProjectId].pm;
  const edits = pm.progressEdits;
  const items = select.effectiveProgress(state, projectId as ProjectId);
  const set = (key: string, v: number) => {
    const nextEdits = { ...edits, [key]: clamp(v) };
    const progress = items.map((i) => ({ key: i.key, label: i.label, percent: i.key === key ? nextEdits[key] : i.percent }));
    dispatch({
      type: "PM_PATCH",
      projectId: projectId as ProjectId,
      patch: { progressEdits: nextEdits, ...(pm.report ? { report: applyProgressToReport(pm.report, progress) } : {}) },
    });
  };
  const overall = select.overallProgress(state, projectId as ProjectId);
  const btn = "pm-focus h-7 w-7 shrink-0 rounded-md border border-[#cbd5e1] bg-white text-sm font-bold text-slate-800";
  return (
    <div>
      <p className="mb-1 text-xs text-muted">{p.id} · {p.name} · phase: <span data-testid="pm-phase">{select.projectPhase(state, projectId as ProjectId)}</span></p>
      <p className="mb-2 text-sm font-semibold text-slate-900">Overall progress: <span data-testid="pm-progress-overall" className="tabular-nums">{overall}%</span></p>
      {items.map((i) => (
        <div key={i.key} className="flex items-end gap-2">
          <div className="min-w-0 flex-1"><ProgressBar testId={`progress-${i.key}`} label={i.label} percent={i.percent} note={i.note} tone={i.tone} /></div>
          <span className="mb-1 inline-flex items-center gap-1">
            <button type="button" data-testid={`pm-progress-dec-${i.key}`} aria-label={`Decrease ${i.label} progress`} disabled={i.percent <= 0} onClick={() => set(i.key, i.percent - 5)} className={`${btn} disabled:opacity-40 disabled:pointer-events-none`}>−</button>
            <input data-testid={`pm-progress-input-${i.key}`} aria-label={`${i.label} percent complete`} type="number" min={0} max={100} value={i.percent} onChange={(e) => set(i.key, Number(e.target.value))} className="pm-focus h-7 w-14 rounded-md border border-[#cbd5e1] bg-white text-center text-xs tabular-nums text-slate-900" />
            <button type="button" data-testid={`pm-progress-inc-${i.key}`} aria-label={`Increase ${i.label} progress`} disabled={i.percent >= 100} onClick={() => set(i.key, i.percent + 5)} className={`${btn} disabled:opacity-40 disabled:pointer-events-none`}>+</button>
          </span>
        </div>
      ))}
    </div>
  );
}
