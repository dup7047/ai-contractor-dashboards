"use client";

import { SecondaryButton, SolidButton } from "@/components/ui/PrimaryAction";
import { inputClass } from "@/components/ui/Field";

export const SAMPLE_QUERY = "Find commercial renovations in Manhattan, $250k–$5M";

export function SearchBar({ query, onChange, onSearch }: { query: string; onChange: (q: string) => void; onSearch: (q: string) => void }) {
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(query);
      }}
    >
      <label htmlFor="bd-query" className="text-xs font-semibold text-ink">
        Describe the opportunities you want
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="bd-query"
          data-testid="bd-query-input"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. hotel renovations in Queens under $2M"
          className={`${inputClass} min-w-0 flex-1`}
        />
        <SolidButton type="submit" data-testid="bd-query-submit">
          Search
        </SolidButton>
        <SecondaryButton
          data-testid="bd-sample-query"
          onClick={() => {
            onChange(SAMPLE_QUERY);
            onSearch(SAMPLE_QUERY);
          }}
        >
          Try sample search
        </SecondaryButton>
      </div>
    </form>
  );
}
