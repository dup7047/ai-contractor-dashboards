import Link from "next/link";

export function RoiBand() {
  return (
    <div className="mt-8 text-center">
      <Link
        href="/roi-calculator"
        data-testid="roi-cta"
        className="group inline-block rounded-xl px-6 py-3 transition-colors hover:bg-slate-50"
      >
        <span className="block text-base font-semibold text-ink group-hover:text-teal-800">Business ROI Calculator</span>
        <span className="block text-sm text-slate-600">Demonstrate the financial value of AI adoption</span>
      </Link>
    </div>
  );
}
