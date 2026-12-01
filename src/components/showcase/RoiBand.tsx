import Link from "next/link";
import { Icon } from "./icons";

export function RoiBand() {
  return (
    <div className="mt-7">
      <Link
        href="/roi-calculator"
        data-testid="roi-cta"
        className="group mx-auto flex max-w-[560px] flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-br from-teal-700 to-[#0e3a5c] p-5 text-white shadow-[0_12px_30px_rgba(14,58,92,.25)] outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:px-6"
      >
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15"><Icon name="chart" size={24} /></span>
        <span className="min-w-0 flex-1 basis-40">
          <span className="block text-[17px] font-bold">Business ROI Calculator</span>
          <span className="block text-[13px] text-teal-50">Demonstrate the financial value of AI adoption</span>
        </span>
        <span className="rounded-[10px] bg-white px-4 py-2 text-[13px] font-semibold text-[#0e3a5c] group-hover:bg-teal-50">Calculate ROI <span aria-hidden="true">→</span></span>
      </Link>
    </div>
  );
}
