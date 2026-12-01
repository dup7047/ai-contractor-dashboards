import Link from "next/link";

const NAV = "rounded-md px-2 py-1.5 text-xs font-medium text-slate-700 outline-none hover:bg-slate-100 hover:text-teal-800 focus-visible:ring-2 focus-visible:ring-teal-700 sm:px-3 sm:text-[13px]";

/** Simple top bar for standalone pages (landing, hub, ROI, status). */
export function ShowcaseTopBar({ back, landingLinks = false }: { back: boolean; landingLinks?: boolean }) {
  return (
    <header data-testid="showcase-top-bar" className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border bg-card px-4 py-2 lg:px-8">
      {landingLinks ? (
        <span className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-ink sm:text-base">
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-teal-700 to-[#0e3a5c] text-sm font-bold text-white">BM</span>
          <span>BMTech Client Showcase</span>
        </span>
      ) : (
        <Link href="/" className="flex items-center gap-2.5 rounded-md text-sm font-bold tracking-tight text-ink outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:text-base">
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-teal-700 to-[#0e3a5c] text-sm font-bold text-white">BM</span>
          <span>BMTech Client Showcase</span>
        </Link>
      )}
      {landingLinks && (
        <nav aria-label="Showcase" className="flex items-center gap-0.5 sm:gap-2">
          <Link href="/status" className={NAV}>Feature status</Link>
          <Link href="/ai-solutions" className={NAV}>AI Command Center</Link>
        </nav>
      )}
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
