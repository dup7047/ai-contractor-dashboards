"use client";

import { ProjectSelector } from "./ProjectSelector";
import { ResetDemoButton } from "./ResetDemoButton";

export function TopBar() {
  return (
    <div className="flex items-start justify-between gap-3">
      <ProjectSelector />
      <ResetDemoButton />
    </div>
  );
}
