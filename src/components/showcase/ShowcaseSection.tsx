import { asset } from "@/lib/asset";
import { WebsiteShowcase } from "./WebsiteShowcase";
import { AiApplications } from "./AiApplications";
import { RoiBand } from "./RoiBand";

/** Full-bleed landing: photo hero, two columns, ROI card. Top bar comes from the standalone shell. */
export function ShowcaseSection() {
  return (
    <div className="bg-[#f4f6f9] text-ink">
      <section aria-labelledby="showcase-title" className="relative isolate overflow-hidden bg-[#0f172a] px-4 pb-12 pt-12 text-center text-white sm:pb-14 sm:pt-14">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset("/images/hero/construction-hero-1200.webp")}
          srcSet={`${asset("/images/hero/construction-hero-800.webp")} 800w, ${asset("/images/hero/construction-hero-1200.webp")} 1200w, ${asset("/images/hero/construction-hero.webp")} 2000w`}
          sizes="100vw"
          alt=""
          width={2000}
          height={1326}
          fetchPriority="high"
          decoding="async"
          data-testid="hero-photo"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_45%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0b1426]/85 via-[#0f1d36]/90 to-[#0b1426]/95" />
        <p className="mx-auto inline-block rounded-full border border-white/30 px-3 py-1 text-xs text-slate-100">Atlas Construction / Demo mode · fictional data</p>
        <h1 id="showcase-title" data-testid="module-title" className="mt-3.5 text-3xl font-bold tracking-tight sm:text-5xl">BMTech Client Showcase</h1>
        <p className="mt-2.5 text-base text-slate-200 sm:text-lg">Construction Industry Solutions</p>
      </section>

      <div className="mx-auto max-w-[1240px] px-4 pb-10 sm:px-8">
        <svg aria-hidden="true" viewBox="0 0 400 40" preserveAspectRatio="none" className="mx-auto hidden h-10 w-1/2 text-slate-300 lg:block" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M200 0v18M0 18h400M0 18v22M400 18v22" vectorEffect="non-scaling-stroke" />
        </svg>
        <div aria-hidden="true" className="mx-auto h-6 w-0.5 bg-slate-300 lg:hidden" />
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-7">
          <WebsiteShowcase />
          <AiApplications />
        </div>
        <RoiBand />
        <p className="mt-7 text-center text-xs text-slate-600">All companies, projects and people are fictional · No messages, calls or purchases are made</p>
        <p className="mt-1 text-center text-[11px] text-slate-600">
          Hero photo: Bradley Andrews on <a className="underline" href="https://unsplash.com/photos/skyscrapers-and-construction-crane-against-sky-KynJZQeGm_Y" target="_blank" rel="noopener noreferrer">Unsplash<span className="sr-only"> (opens in new tab)</span></a>
        </p>
      </div>
    </div>
  );
}
