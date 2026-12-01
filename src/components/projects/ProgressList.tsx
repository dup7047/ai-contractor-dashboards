import { progressItems } from "@/data/schedule";
import { projectById } from "@/data/projects";
import { ProgressBar } from "@/components/ui/ProgressBar";

export function ProgressList({ projectId }: { projectId: string }) {
  const p = projectById(projectId);
  if (projectId !== "AT-001") {
    return (
      <div>
        <p className="mb-1 text-xs text-muted">
          {p.id} · {p.name} · phase: {p.phase}
        </p>
        <ProgressBar label="Overall progress" percent={p.percentComplete} note={`${p.percentComplete}%`} />
        <p className="mt-2 text-xs text-muted">Trade-level progress detail is sample data for AT-001 only.</p>
      </div>
    );
  }
  return (
    <div>
      <p className="mb-1 text-xs text-muted">AT-001 · Midtown office renovation</p>
      {progressItems.map((i) => (
        <ProgressBar key={i.key} testId={`progress-${i.key}`} label={i.label} percent={i.percent} note={i.note} tone={i.tone} />
      ))}
    </div>
  );
}
