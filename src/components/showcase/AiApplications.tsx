import Link from "next/link";
import { modules } from "@/data/modules";
import { ShowcaseCard } from "./ShowcaseCard";

export function AiApplications() {
  return (
    <ShowcaseCard icon="brain" iconClass="text-emerald-500" title="AI Applications" subtitle="Business automation">
      {modules.slice(0, 5).map((m, i) => (
        <li key={m.key}>
          <Link href={m.route} data-testid={`ai-solution-card-0${i + 1}`} className="group flex items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-3 transition-all hover:border-border hover:bg-slate-50 hover:shadow-card">
            <span>
              <span className="block text-xs uppercase tracking-wide text-slate-600">AI SOLUTION 0{i + 1}</span>
              <span className="text-sm font-medium text-ink">{m.name}</span>
            </span>
            <span aria-hidden="true" className="text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-teal-700">→</span>
          </Link>
        </li>
      ))}
    </ShowcaseCard>
  );
}
