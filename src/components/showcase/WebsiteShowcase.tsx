import { websites } from "@/data/websites";
import { ShowcaseCard } from "./ShowcaseCard";

export function WebsiteShowcase() {
  return (
    <ShowcaseCard icon="globe" iconClass="text-blue-500" title="Website Showcase" subtitle="Digital presence">
      {websites.map((w) => (
        <li key={w.id}>
          <a
            href={w.href}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`website-card-${w.id}`}
            className="block rounded-lg px-2 py-2 transition-colors hover:bg-slate-50"
          >
            <span className="block text-xs uppercase tracking-wide text-slate-600">{w.number}</span>
            <span className="text-sm font-medium text-ink">
              {w.concept}<span className="sr-only"> (opens in new tab)</span>
            </span>
          </a>
        </li>
      ))}
    </ShowcaseCard>
  );
}
