import { websites } from "@/data/websites";
import { Panel } from "@/components/ui/Panel";

export function WebsiteShowcase() {
  return (
    <Panel title="Digital presence · Website Showcase">
      <ul className="flex flex-col gap-2">
        {websites.map((w) => (
          <li key={w.id}>
            <a
              href={w.href}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`website-card-${w.id}`}
              className="block rounded-lg border border-border p-3 hover:bg-surface"
            >
              <span className="block text-xs font-semibold tracking-wide text-muted">{w.number}</span>
              <span className="font-semibold text-teal-700 underline">
                {w.concept}<span className="sr-only"> (opens in new tab)</span>
              </span>
              <span aria-hidden="true"> ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
