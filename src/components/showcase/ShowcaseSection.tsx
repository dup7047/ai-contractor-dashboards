import { WebsiteShowcase } from "./WebsiteShowcase";
import { AiApplications } from "./AiApplications";
import { RoiBand } from "./RoiBand";

export function ShowcaseSection() {
  return (
    <section aria-labelledby="showcase-title" className="enter overflow-hidden rounded-3xl border border-border bg-slate-50 shadow-card">
      <div className="relative border-b border-border bg-gradient-to-br from-teal-50 via-white to-sky-50 px-5 pb-8 pt-10 text-center sm:px-8 sm:pb-12 sm:pt-16" style={{ backgroundImage: "linear-gradient(135deg,#f0fdfa 0%,#fff 50%,#f0f9ff 100%),repeating-linear-gradient(0deg,rgba(15,23,42,.035) 0 1px,transparent 1px 28px)", backgroundBlendMode: "multiply" }}>
        <h1 id="showcase-title" data-testid="module-title" className="text-3xl font-semibold tracking-tight text-slate-800 sm:text-5xl">BMTech Client Showcase</h1>
        <p className="mt-3 text-base text-slate-600 sm:text-lg">Construction Industry Solutions</p>
      </div>
      <div className="mx-auto max-w-[1160px] p-3 pt-0 sm:p-10 sm:pt-0">
        <svg aria-hidden="true" viewBox="0 0 400 44" preserveAspectRatio="none" className="mx-auto hidden h-11 w-[calc(50%+1px)] min-w-[240px] text-teal-700/60 lg:block" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M200 0v14M64 30a16 16 0 0 1 16-16h240a16 16 0 0 1 16 16v0M64 30v8M336 30v8M59 33l5 7 5-7M331 33l5 7 5-7" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div aria-hidden="true" className="mx-auto my-5 h-px w-16 bg-slate-300 lg:hidden" />
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-8">
          <WebsiteShowcase />
          <AiApplications />
        </div>
        <RoiBand />
      </div>
    </section>
  );
}
