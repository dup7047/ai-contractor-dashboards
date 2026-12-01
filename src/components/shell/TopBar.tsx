"use client";

import { activeProjectLabel } from "@/state/selectors";
import { useDemo } from "@/state/DemoStateProvider";
import { ProjectSelector } from "./ProjectSelector";
import { ResetDemoButton } from "./ResetDemoButton";

export function TopBar() {
  const { state } = useDemo();
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <ProjectSelector />
        <span
          data-testid="active-project-label"
          className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-ink"
        >
          {activeProjectLabel(state)}
        </span>
      </div>
      <ResetDemoButton />
    </div>
  );
}
