import Link from "next/link";

/** Simple top bar for standalone pages (landing, hub, ROI, status). */
export function ShowcaseTopBar({ back }: { back: boolean }) {
  return (
    <header data-testid="showcase-top-bar" className="flex h-14 items-center justify-between gap-3 border-b border-border bg-card px-4 lg:px-8">
      <Link href="/" className="flex items-center gap-2.5 rounded-md text-base font-bold tracking-tight text-ink">
        <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-teal-800 text-sm font-bold text-white">BM</span>
        <span>BMTech Client Showcase</span>
      </Link>
      {back && (
        <Link
          href="/"
          data-testid="back-to-showcase"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-card px-3 text-sm font-semibold text-teal-800 hover:border-teal-700 hover:bg-surface"
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
          Back to showcase
        </Link>
      )}
    </header>
  );
}
