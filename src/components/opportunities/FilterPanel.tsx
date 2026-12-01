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
    <div role="group" aria-label="Opportunity filters" className="flex flex-wrap items-end gap-2">
      <div className="flex flex-col gap-1">
        <label htmlFor="bd-type" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Type</label>
        <div className="relative">
          <select id="bd-type" data-testid="bd-filter-type" className={`${sel} max-w-[11rem]`} value={filters.type} onChange={(e) => onChange({ type: e.target.value })}>
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {chev}
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="bd-location" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Location</label>
        <div className="relative">
          <select id="bd-location" data-testid="bd-filter-location" className={sel} value={filters.location} onChange={(e) => onChange({ location: e.target.value })}>
            <option value="">Any location</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          {chev}
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="bd-min" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Min value ($)</label>
        <input id="bd-min" type="number" min={0} step={50000} data-testid="bd-filter-min" className={`${dark.input} w-28 tabular-nums`} value={filters.min ?? ""} onChange={(e) => onChange({ min: num(e.target.value) })} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="bd-max" className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Max value ($)</label>
        <input id="bd-max" type="number" min={0} step={50000} data-testid="bd-filter-max" className={`${dark.input} w-28 tabular-nums`} value={filters.max ?? ""} onChange={(e) => onChange({ max: num(e.target.value) })} />
      </div>
      <button type="button" data-testid="bd-filter-clear" onClick={onClear} className={`${dark.ghost} min-h-10`}>
        Clear filters
      </button>
      {filters.keywords.length > 0 && <p className="w-full text-xs text-slate-400">Keywords: {filters.keywords.join(", ")}</p>}
    </div>
  );
}
