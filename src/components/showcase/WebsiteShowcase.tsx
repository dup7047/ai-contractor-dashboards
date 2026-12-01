import { websites } from "@/data/websites";
import { asset } from "@/lib/asset";
import { ShowcaseCard } from "./ShowcaseCard";

export function WebsiteShowcase() {
  return (
    <ShowcaseCard icon="globe" iconClass="text-blue-500" title="Website Showcase" subtitle="Digital presence">
      {websites.map((w, i) => (
        <li key={w.id}>
          <a
            href={w.href}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`website-card-${w.id}`}
            className="group flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 transition-all hover:border-border hover:bg-slate-50 hover:shadow-card"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset(w.thumb)}
              alt=""
              width={96}
              height={60}
              loading={i < 2 ? "eager" : "lazy"}
              decoding="async"
              data-testid={`website-thumb-${w.id}`}
              className="h-[60px] w-24 shrink-0 rounded-lg border border-border object-cover shadow-sm transition-transform duration-200 group-hover:scale-105"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-xs uppercase tracking-wide text-slate-600">{w.number}</span>
              <span className="text-sm font-medium text-ink">
                {w.concept}<span className="sr-only"> (opens in new tab)</span>
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-700">↗</span>
          </a>
        </li>
      ))}
    </ShowcaseCard>
  );
}
