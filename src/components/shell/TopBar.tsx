"use client";

import { ProjectSelector } from "./ProjectSelector";
import { ResetDemoButton } from "./ResetDemoButton";

/** Module header bar; only rendered inside the five module dashboards. */
export function TopBar() {
  return (
    <div data-testid="top-bar" className="flex items-center justify-between gap-2 sm:gap-3">
      <ProjectSelector />
      <ResetDemoButton />
    </div>
  );
}
