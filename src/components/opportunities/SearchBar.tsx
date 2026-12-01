"use client";

import { IconSearch, IconSpark } from "./Icons";
import { dark } from "./crm";

import type { ProjectId } from "@/data/types";

export const SAMPLE_QUERY = "Find commercial renovations in Manhattan, $250k–$5M";

/** Per-project sample searches; each returns at least one scoped opportunity. */
export const SAMPLE_QUERIES: Record<ProjectId, string> = {
  "AT-001": SAMPLE_QUERY,
  "AT-002": "Find residential renovations in Brooklyn",
  "AT-003": "Find commercial renovations in Queens",
};

export function SearchBar({ projectId, query, onChange, onSearch }: { projectId: ProjectId; query: string; onChange: (q: string) => void; onSearch: (q: string) => void }) {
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
      <button type="submit" data-testid="bd-query-submit" className={`${dark.ghost} min-h-10 flex-1 sm:flex-none`}>
        Search
      </button>
      <button
        type="button"
        data-testid="bd-sample-query"
        className={`rounded-full bg-teal-400 px-4 py-1.5 text-xs font-bold text-slate-950 shadow-[0_6px_16px_-6px_rgba(45,212,191,0.8)] hover:bg-teal-300 inline-flex min-h-10 flex-[2] items-center justify-center gap-1.5 sm:flex-none`}
        onClick={() => {
          onChange(SAMPLE_QUERIES[projectId] ?? SAMPLE_QUERY);
          onSearch(SAMPLE_QUERIES[projectId] ?? SAMPLE_QUERY);
        }}
      >
        <IconSpark size={13} /> Try sample search
      </button>
    </form>
  );
}
