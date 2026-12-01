import Link from "next/link";
import { modules } from "@/data/modules";
import { Panel } from "@/components/ui/Panel";

export function AiApplications() {
  return (
    <Panel title="Business automation · AI Applications">
      <ul className="flex flex-col gap-2">
        {modules.slice(0, 5).map((m, i) => (
          <li key={m.key}>
            <Link href={m.route} data-testid={`ai-solution-card-0${i + 1}`} className="block rounded-lg border border-border p-3 hover:bg-surface">
              <span className="block text-xs font-semibold tracking-wide text-muted">AI SOLUTION 0{i + 1}</span>
              <span className="font-semibold text-teal-700 underline">{m.name}</span>
              <span className="block text-sm text-muted">{m.problem}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
