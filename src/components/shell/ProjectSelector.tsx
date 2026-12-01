"use client";

import { projects } from "@/data/projects";
import { useDemo } from "@/state/DemoStateProvider";
import type { ProjectId } from "@/state/types";

export function ProjectSelector() {
  const { state, dispatch } = useDemo();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="project-selector" className="text-xs font-semibold text-muted">
        Active project
      </label>
      <select
        id="project-selector"
        data-testid="project-selector"
        value={state.activeProjectId}
        onChange={(e) => dispatch({ type: "SET_ACTIVE_PROJECT", id: e.target.value as ProjectId })}
        className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-ink"
      >
        {projects
          .filter((p) => p.selectable)
          .map((p) => (
            <option key={p.id} value={p.id}>
              {p.id} · {p.name}
            </option>
          ))}
      </select>
    </div>
  );
}
