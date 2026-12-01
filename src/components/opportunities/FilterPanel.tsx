"use client";

import { Field, inputClass } from "@/components/ui/Field";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { LOCATIONS } from "@/lib/opportunities";
import type { OppFilters } from "@/state/types";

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

export function FilterPanel({ filters, onChange, onClear }: { filters: OppFilters; onChange: (f: Partial<OppFilters>) => void; onClear: () => void }) {
  const num = (v: string) => (v.trim() === "" ? null : Math.max(0, Number(v)));
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      <Field id="bd-type" label="Type">
        <select id="bd-type" data-testid="bd-filter-type" className={inputClass} value={filters.type} onChange={(e) => onChange({ type: e.target.value })}>
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="bd-location" label="Location">
        <select id="bd-location" data-testid="bd-filter-location" className={inputClass} value={filters.location} onChange={(e) => onChange({ location: e.target.value })}>
          <option value="">Any location</option>
          {LOCATIONS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Field id="bd-min" label="Min value ($)">
        <input id="bd-min" type="number" min={0} step={50000} data-testid="bd-filter-min" className={inputClass} value={filters.min ?? ""} onChange={(e) => onChange({ min: num(e.target.value) })} />
      </Field>
      <Field id="bd-max" label="Max value ($)">
        <input id="bd-max" type="number" min={0} step={50000} data-testid="bd-filter-max" className={inputClass} value={filters.max ?? ""} onChange={(e) => onChange({ max: num(e.target.value) })} />
      </Field>
      <div className="col-span-2 flex items-end md:col-span-1">
        <SecondaryButton data-testid="bd-filter-clear" onClick={onClear} className="w-full">
          Clear filters
        </SecondaryButton>
      </div>
      {filters.keywords.length > 0 && (
        <p className="col-span-2 text-xs text-muted md:col-span-5">Keywords: {filters.keywords.join(", ")}</p>
      )}
    </div>
  );
}
