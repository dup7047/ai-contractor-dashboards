import Link from "next/link";
import { Icon } from "./icons";

export function RoiBand() {
  return (
    <div className="mt-10 sm:mt-12">
      <Link
        href="/roi-calculator"
        data-testid="roi-cta"
        className="card-lift group mx-auto flex max-w-3xl items-center gap-4 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 to-white p-4 shadow-card outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 sm:p-5"
      >
        <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-700 text-white"><Icon name="chart" size={24} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold text-ink group-hover:text-teal-800">Business ROI Calculator</span>
          <span className="block text-sm text-slate-600">Demonstrate the financial value of AI adoption</span>
        </span>
        <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-700 text-white transition-transform group-hover:translate-x-1">→</span>
      </Link>
    </div>
  );
}
