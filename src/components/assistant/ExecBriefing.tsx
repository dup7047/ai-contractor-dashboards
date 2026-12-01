import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import type { Briefing } from "@/lib/briefing";

export function ExecBriefing({ briefing }: { briefing: Briefing }) {
  return (
    <div data-testid="exec-briefing" aria-live="polite">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink">{briefing.date}</span>
        <SimulatedBadge />
        <span className="text-xs text-muted">Simulated integration · drawn from all modules</span>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        {briefing.bullets.map((b) => (
          <li key={b.id} data-testid={`briefing-${b.id}`} className={b.emphasis ? "font-semibold text-red-700" : ""}>{b.text}</li>
        ))}
      </ul>
    </div>
  );
}
