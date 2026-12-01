"use client";

import { progressByProject } from "@/data/schedule";
import { projectById } from "@/data/projects";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useDemo } from "@/state/DemoStateProvider";
import type { ProjectId } from "@/state/types";

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v) || 0));

export function ProgressList({ projectId }: { projectId: string }) {
  const { state, dispatch } = useDemo();
  const p = projectById(projectId);
  const edits = state.projects[projectId as ProjectId].pm.progressEdits;
  const items = (progressByProject[projectId as keyof typeof progressByProject] ?? []).map((i) => {
    const e = edits?.[i.key];
    if (e === undefined || e === i.percent) return i;
    return { ...i, percent: e, note: e >= 100 ? "Complete" : `${e}%`, tone: e >= 100 ? ("ok" as const) : ("neutral" as const) };
  });
  const set = (key: string, v: number) =>
    dispatch({ type: "PM_PATCH", projectId: projectId as ProjectId, patch: { progressEdits: { ...edits, [key]: clamp(v) } } });
  const overall = items.length ? Math.round((items.reduce((s, i) => s + i.percent, 0) / items.length) * 10) / 10 : 0;
  const btn = "pm-focus h-7 w-7 shrink-0 rounded-md border border-[#cbd5e1] bg-white text-sm font-bold text-slate-800";
  return (
    <div>
      <p className="mb-1 text-xs text-muted">{p.id} · {p.name} · phase: {p.phase}</p>
      <p className="mb-2 text-sm font-semibold text-slate-900">Overall progress: <span data-testid="pm-progress-overall" className="tabular-nums">{overall}%</span></p>
      {items.map((i) => (
        <div key={i.key} className="flex items-end gap-2">
          <div className="min-w-0 flex-1"><ProgressBar testId={`progress-${i.key}`} label={i.label} percent={i.percent} note={i.note} tone={i.tone} /></div>
          <span className="mb-1 inline-flex items-center gap-1">
            <button type="button" data-testid={`pm-progress-dec-${i.key}`} aria-label={`Decrease ${i.label} progress`} onClick={() => set(i.key, i.percent - 5)} className={btn}>−</button>
            <input data-testid={`pm-progress-input-${i.key}`} aria-label={`${i.label} percent complete`} type="number" min={0} max={100} value={i.percent} onChange={(e) => set(i.key, Number(e.target.value))} className="pm-focus h-7 w-14 rounded-md border border-[#cbd5e1] bg-white text-center text-xs tabular-nums text-slate-900" />
            <button type="button" data-testid={`pm-progress-inc-${i.key}`} aria-label={`Increase ${i.label} progress`} onClick={() => set(i.key, i.percent + 5)} className={btn}>+</button>
          </span>
        </div>
      ))}
    </div>
  );
}
