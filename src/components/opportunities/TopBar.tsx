import type { ReactNode } from "react";
import { IconBell, IconLayers } from "./Icons";

export const TABS = ["Pipeline", "Opportunities", "Companies", "Activities", "Tasks", "Insights"] as const;
export type CrmTab = (typeof TABS)[number];

export function TopBar({ search, tab, onTab }: { search: ReactNode; tab: CrmTab; onTab: (t: CrmTab) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-white/10 px-4 py-3">
      <div className="flex items-center gap-2 text-sm font-bold text-white">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-md">
          <IconLayers size={15} />
        </span>
        Atlas CRM
      </div>
      <nav aria-label="CRM sections" className="order-3 flex max-w-full flex-wrap gap-1 py-0.5 lg:order-none">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            data-testid={`crm-tab-${t.toLowerCase()}`}
            aria-current={tab === t ? "page" : undefined}
            onClick={() => onTab(t)}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition-colors ${tab === t ? "bg-blue-600 text-white shadow-[0_4px_12px_-4px_rgba(37,99,235,0.9)]" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
          >
            {t}
          </button>
        ))}
      </nav>
      <div className="ml-auto flex w-full min-w-0 basis-full items-center gap-3 lg:max-w-xl lg:basis-auto lg:flex-1">
        {search}
        <span className="pointer-events-none relative hidden cursor-default select-none text-slate-300 sm:block" aria-hidden="true" role="presentation">
          <IconBell size={17} />
          <span className="absolute -right-1.5 -top-1.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-red-600 text-[9px] font-bold text-white">3</span>
        </span>
        <span aria-hidden="true" role="presentation" className="pointer-events-none grid cursor-default select-none h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-sky-600 text-[11px] font-bold text-white ring-2 ring-white/20">
          AC
        </span>
      </div>
    </div>
  );
}
