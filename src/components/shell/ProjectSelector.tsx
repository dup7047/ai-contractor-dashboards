"use client";

import * as Select from "@radix-ui/react-select";
import { usePathname } from "next/navigation";
import { projects } from "@/data/projects";
import { useDemo } from "@/state/DemoStateProvider";
import { select } from "@/lib/demoStore";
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
  const pathname = usePathname();
  // The hub (/ai-solutions) also switches the active project; the landing page hides the selector entirely.
  const scoped = isProjectScoped(pathname) || (pathname ?? "").replace(/\/+$/, "") === "/ai-solutions";
  const active = options.find((p) => p.id === state.activeProjectId) ?? options[0];
  return (
    <div className="min-w-0 flex-1 sm:max-w-md" data-testid="project-selector-wrap">
      <Select.Root
        value={state.activeProjectId}
        disabled={!scoped}
        onValueChange={(v) => dispatch({ type: "SET_ACTIVE_PROJECT", id: v as ProjectId })}
      >
        <Select.Trigger
          id="project-selector"
          data-testid="project-selector"
          aria-label={`Active project: ${active.name} (${active.id})`}
          aria-describedby={scoped ? undefined : "project-selector-note"}
          className="ps-trigger"
        >
          <span className="ps-label max-sm:hidden">Active project</span>
          <Select.Value>
            <span className="flex min-w-0 items-center gap-2 overflow-hidden">
              <span data-testid="active-project-label" className="ps-label-row">
                <span className="ps-name" title={active.name}>{active.name}</span>
                <span className="ps-id">{active.id}</span>
              </span>
              <span className={dotClass(active.risk)} title={RISK_TEXT[active.risk]} aria-label={RISK_TEXT[active.risk]} />
            </span>
          </Select.Value>
          <Select.Icon className="ps-icon"><Chevron /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content className="ps-content" position="popper" sideOffset={6} align="start" collisionPadding={12}>
            <Select.Viewport className="ps-viewport">
              {options.map((p) => (
                <Select.Item key={p.id} value={p.id} className="ps-item" data-testid={`project-option-${p.id}`}>
                  <span className="ps-item-top">
                    <span className={dotClass(p.risk)} title={RISK_TEXT[p.risk]} aria-label={RISK_TEXT[p.risk]} />
                    <Select.ItemText>
                      <span className="ps-item-name">{p.name}</span>
                      <span className="ps-item-id">{p.id}</span>
                    </Select.ItemText>
                  </span>
                  <span className="ps-item-meta">
                    <span>{p.sqft.toLocaleString("en-US")} sf</span>
                    <span>{select.overallProgress(state, p.id)}% complete</span>
                    <span>{p.phase}</span>
                    <span>{RISK_TEXT[p.risk]}</span>
                  </span>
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
