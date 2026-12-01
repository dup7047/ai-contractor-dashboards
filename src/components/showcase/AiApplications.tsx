import Link from "next/link";
import { modules } from "@/data/modules";
import { ShowcaseCard } from "./ShowcaseCard";

export function AiApplications() {
  return (
    <ShowcaseCard icon="brain" iconClass="text-emerald-500" title="AI Applications" subtitle="Business automation">
      {modules.slice(0, 5).map((m, i) => (
        <li key={m.key}>
          <Link href={m.route} data-testid={`ai-solution-card-0${i + 1}`} className="block rounded-lg px-2 py-2 transition-colors hover:bg-slate-50">
            <span className="block text-xs uppercase tracking-wide text-slate-600">AI SOLUTION 0{i + 1}</span>
            <span className="text-sm font-medium text-ink">{m.name}</span>
          </Link>
        </li>
      ))}
    </ShowcaseCard>
  );
}
