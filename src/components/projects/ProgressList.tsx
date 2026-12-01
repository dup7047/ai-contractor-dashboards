import { progressByProject } from "@/data/schedule";
import { projectById } from "@/data/projects";
import { ProgressBar } from "@/components/ui/ProgressBar";

export function ProgressList({ projectId }: { projectId: string }) {
  const p = projectById(projectId);
  const items = progressByProject[projectId as keyof typeof progressByProject] ?? [];
  return (
    <div>
      <p className="mb-1 text-xs text-muted">{p.id} · {p.name} · phase: {p.phase}</p>
      {items.map((i) => (
        <ProgressBar key={i.key} testId={`progress-${i.key}`} label={i.label} percent={i.percent} note={i.note} tone={i.tone} />
      ))}
    </div>
  );
}
