"use client";

import { IconSearch, IconSpark } from "./Icons";
import { dark } from "./crm";

export const SAMPLE_QUERY = "Find commercial renovations in Manhattan, $250k–$5M";

export function SearchBar({ query, onChange, onSearch }: { query: string; onChange: (q: string) => void; onSearch: (q: string) => void }) {
  return (
    <form
      className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(query);
      }}
    >
      <label htmlFor="bd-query" className="sr-only">
        Describe the opportunities you want
      </label>
      <div className="relative min-w-[12rem] basis-full flex-1 sm:basis-auto">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <IconSearch size={14} />
        </span>
        <input
          id="bd-query"
          data-testid="bd-query-input"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. hotel renovations in Queens under $2M"
          className={`${dark.input} min-h-10 w-full py-2 pl-8`}
        />
      </div>
      <button type="submit" data-testid="bd-query-submit" className={`${dark.solid} min-h-10 flex-1 sm:flex-none`}>
        Search
      </button>
      <button
        type="button"
        data-testid="bd-sample-query"
        className={`${dark.ghost} inline-flex min-h-10 flex-[2] items-center justify-center gap-1.5 sm:flex-none`}
        onClick={() => {
          onChange(SAMPLE_QUERY);
          onSearch(SAMPLE_QUERY);
        }}
      >
        <IconSpark size={13} /> Try sample search
      </button>
    </form>
  );
}
