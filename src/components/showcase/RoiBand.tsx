import Link from "next/link";

export function RoiBand() {
  return (
    <div className="mt-8 text-center">
      <Link
        href="/roi-calculator"
        data-testid="roi-cta"
        className="card-lift group inline-block rounded-2xl border border-border bg-card px-8 py-4 shadow-card"
      >
        <span className="block text-base font-semibold text-ink group-hover:text-teal-800">Business ROI Calculator</span>
        <span className="block text-sm text-slate-600">Demonstrate the financial value of AI adoption</span>
      </Link>
    </div>
  );
}
