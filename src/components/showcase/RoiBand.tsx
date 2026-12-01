import Link from "next/link";

export function RoiBand() {
  return (
    <section aria-labelledby="roi-band-title" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5 shadow-sm">
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted">BUSINESS ROI CALCULATOR</p>
        <h2 id="roi-band-title" className="text-lg font-bold text-ink">Demonstrate the financial value of AI adoption</h2>
      </div>
      <Link href="/roi-calculator" data-testid="roi-cta" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
        Open ROI calculator ›
      </Link>
    </section>
  );
}
