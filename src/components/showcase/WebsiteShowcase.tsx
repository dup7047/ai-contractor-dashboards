import { websites } from "@/data/websites";
import { asset } from "@/lib/asset";
import { KICKER, SHOW_ROW, THUMB } from "./rowStyle";
import { ShowcaseCard } from "./ShowcaseCard";

const BLURBS = [
  "Independent contractor brand site",
  "NYC project map, RFPs, subcontractors",
  "High-end renovation portfolio",
  "Instant estimates and AI chat",
  "Progress, invoices and documents",
];

export function WebsiteShowcase() {
  return (
    <ShowcaseCard icon="globe" iconClass="bg-blue-50 text-blue-700" title="Website Showcase" subtitle="Digital presence">
      {websites.map((w, i) => (
        <li key={w.id}>
          <a href={w.href} target="_blank" rel="noopener noreferrer" data-testid={`website-card-${w.id}`} className={SHOW_ROW}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(w.thumb)} alt="" width={120} height={74} loading={i < 2 ? "eager" : "lazy"} decoding="async" data-testid={`website-thumb-${w.id}`} className={THUMB} />
            <span className="min-w-0 flex-1">
              <span className={KICKER}>{w.number}</span>
              <span className="mt-0.5 block text-[15px] font-semibold text-ink">
                {w.concept}<span className="sr-only"> (opens in new tab)</span>
              </span>
              <span className="mt-0.5 block text-[13px] text-slate-600">{BLURBS[i]}</span>
            </span>
            <span aria-hidden="true" className="text-lg text-slate-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-700 motion-reduce:transition-none">↗</span>
          </a>
        </li>
      ))}
    </ShowcaseCard>
  );
}
