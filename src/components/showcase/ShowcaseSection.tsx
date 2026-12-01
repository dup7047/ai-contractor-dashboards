import { WebsiteShowcase } from "./WebsiteShowcase";
import { AiApplications } from "./AiApplications";
import { RoiBand } from "./RoiBand";

export function ShowcaseSection() {
  return (
    <section aria-labelledby="showcase-title" className="enter rounded-2xl border border-border bg-gradient-to-b from-white to-slate-50 p-5 shadow-card sm:p-8">
      <div className="text-center">
        <h1 id="showcase-title" data-testid="module-title" className="text-3xl font-semibold tracking-tight text-slate-600 sm:text-4xl">BMTech Client Showcase</h1>
        <p className="mt-2 text-sm text-slate-600">Construction Industry Solutions</p>
      </div>
      <svg aria-hidden="true" viewBox="0 0 400 40" preserveAspectRatio="none" className="mx-auto mt-4 hidden h-10 w-[calc(50%+1px)] min-w-[240px] text-slate-400 lg:block" fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
        <path d="M200 0v14M50 14h300M50 14v22M350 14v22M45 31l5 6 5-6M345 31l5 6 5-6" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-6 grid gap-4 lg:mt-2 lg:grid-cols-2">
        <WebsiteShowcase />
        <AiApplications />
      </div>
      <RoiBand />
    </section>
  );
}
