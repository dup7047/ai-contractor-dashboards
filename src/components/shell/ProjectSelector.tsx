"use client";

import * as Select from "@radix-ui/react-select";
import { usePathname } from "next/navigation";
import { projects } from "@/data/projects";
import { useDemo } from "@/state/DemoStateProvider";
import type { ProjectId } from "@/state/types";
import { isProjectScoped, PROJECT_NOTE } from "./projectScope";
import "./projectSelector.css";

const options = projects.filter((p) => p.selectable);
const dotClass = (risk: string) => `ps-dot ps-dot-${risk.toLowerCase()}`;
const RISK_TEXT: Record<string, string> = { High: "High risk", Medium: "Medium risk", None: "On track" };

function Chevron() {
  return (
    <svg aria-hidden="true" className="ps-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function ProjectSelector() {
  const { state, dispatch } = useDemo();
  const scoped = isProjectScoped(usePathname());
  const active = options.find((p) => p.id === state.activeProjectId) ?? options[0];
  return (
    <div className="min-w-0 flex-1 sm:max-w-md">
      <span id="project-selector-label" className="mb-1 block text-xs font-semibold text-slate-700">
        Active project
      </span>
      <Select.Root
        value={state.activeProjectId}
        disabled={!scoped}
        onValueChange={(v) => dispatch({ type: "SET_ACTIVE_PROJECT", id: v as ProjectId })}
      >
        <Select.Trigger
          id="project-selector"
          data-testid="project-selector"
          aria-labelledby="project-selector-label project-selector"
          aria-describedby={scoped ? undefined : "project-selector-note"}
          className="ps-trigger"
        >
          <Select.Value className="block min-w-0 flex-1 overflow-hidden">
            <span className="flex min-w-0 items-center gap-2.5 overflow-hidden">
              <span aria-hidden="true" className={dotClass(active.risk)} />
              <span data-testid="active-project-label" className="truncate"><span className="max-sm:hidden">Project </span>{active.id} · {active.name}</span>
            </span>
          </Select.Value>
          <Select.Icon className="ml-auto flex"><Chevron /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content className="ps-content" position="popper" sideOffset={6} align="start" collisionPadding={12}>
            <Select.Viewport className="ps-viewport">
              {options.map((p) => (
                <Select.Item key={p.id} value={p.id} className="ps-item" data-testid={`project-option-${p.id}`}>
                  <Select.ItemText>
                    <span className="ps-item-top">
                      <span aria-hidden="true" className={dotClass(p.risk)} />
                      <span>{p.name}</span>
                      <span className="ps-item-id">{p.id}</span>
                    </span>
                    <span className="ps-item-meta">
                      <span>{p.sqft.toLocaleString("en-US")} sf</span>
                      <span>{p.percentComplete}% complete</span>
                      <span>{p.phase}</span>
                      <span>{RISK_TEXT[p.risk]}</span>
                    </span>
                  </Select.ItemText>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
      {!scoped && (
        <p id="project-selector-note" data-testid="project-selector-note" className="ps-note">
          {PROJECT_NOTE}
        </p>
      )}
    </div>
  );
}
