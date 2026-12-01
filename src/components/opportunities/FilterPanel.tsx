"use client";

import { LOCATIONS } from "@/lib/opportunities";
import type { OppFilters } from "@/state/types";
import { IconChevron } from "./Icons";
import { dark } from "./crm";

const TYPES: { value: string; label: string }[] = [
  { value: "", label: "Any type" },
  { value: "commercial", label: "Commercial (office, retail, hospitality, healthcare)" },
  { value: "residential", label: "Residential" },
  { value: "Commercial office", label: "Commercial office" },
  { value: "Retail", label: "Retail" },
  { value: "Hospitality", label: "Hospitality" },
  { value: "Healthcare", label: "Healthcare" },
  { value: "Education", label: "Education" },
  { value: "Industrial", label: "Industrial" },
];

const sel = `${dark.input} appearance-none pr-7`;

export function FilterPanel({ filters, onChange, onClear }: { filters: OppFilters; onChange: (f: Partial<OppFilters>) => void; onClear: () => void }) {
  const num = (v: string) => (v.trim() === "" ? null : Math.max(0, Number(v)));
  const chev = <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"><IconChevron size={12} /></span>;
  return (
    <div role="group" aria-label="Opportunity filters" className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap">
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="bd-type" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Type</label>
        <div className="relative">
          <select id="bd-type" data-testid="bd-filter-type" className={`${sel} w-full sm:max-w-[11rem]`} value={filters.type} onChange={(e) => onChange({ type: e.target.value })}>
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {chev}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="bd-location" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Location</label>
        <div className="relative">
          <select id="bd-location" data-testid="bd-filter-location" className={`${sel} w-full`} value={filters.location} onChange={(e) => onChange({ location: e.target.value })}>
            <option value="">Any location</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          {chev}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="bd-min" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Min value ($)</label>
        <input id="bd-min" type="number" inputMode="numeric" placeholder="No limit" min={0} step={50000} data-testid="bd-filter-min" className={`${dark.input} min-h-10 w-full tabular-nums sm:w-32`} value={filters.min ?? ""} onChange={(e) => onChange({ min: num(e.target.value) })} />
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="bd-max" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Max value ($)</label>
        <input id="bd-max" type="number" inputMode="numeric" placeholder="No limit" min={0} step={50000} data-testid="bd-filter-max" className={`${dark.input} min-h-10 w-full tabular-nums sm:w-32`} value={filters.max ?? ""} onChange={(e) => onChange({ max: num(e.target.value) })} />
      </div>
      <button type="button" data-testid="bd-filter-clear" onClick={onClear} className={`${dark.ghost} col-span-2 min-h-10 sm:col-span-1`}>
        Clear filters
      </button>
      {filters.min !== null && filters.max !== null && filters.min > filters.max && (
        <p data-testid="bd-filter-warning" role="status" className="col-span-2 w-full text-xs text-amber-300">Min value is above max value, so no opportunities can match.</p>
      )}
      {filters.keywords.length > 0 && <p className="col-span-2 w-full text-xs text-slate-400">Keywords: {filters.keywords.join(", ")}</p>}
    </div>
  );
}
