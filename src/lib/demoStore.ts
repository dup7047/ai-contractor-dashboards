"use client";

/**
 * Shared contract for cross-module demo state.
 *
 * Every module worker must call these action creators and selectors (or
 * `useDemoStore`) instead of inventing a second store. Persistence
 * (per-project localStorage), seeds, and Reset live in `src/state/*`; this
 * module is the typed API: actions, selectors, and a document-level event
 * bus so other modules can react (e.g. an EA lead appearing on BD / the hub).
 */

import { useCallback, useMemo } from "react";
import { DEMO_TODAY, addDays } from "@/lib/demoDate";
import { useDemo } from "@/state/DemoStateProvider";
import type { Action } from "@/state/reducer";
import {
  activeDocs,
  activeEstimate,
  activeProject,
  activeProjectLabel,
  estimateFor,
  bdHubKpi,
  followUpsAwaiting,
  inboundLeadCount,
  launchMetrics,
  newLeadCount,
  qualifiedCount,
  firmWideQualified,
  projectQualified,
  effectiveProgress,
  overallProgress,
  projectPhase,
  storyFlags,
  storyProgress,
} from "@/state/selectors";
import { seedState } from "@/state/seeds";
import type { DemoState, DocRiskStatus, ProjectId } from "@/state/types";
import type { CallRecord, Lead, Task } from "@/data/types";

export type { DocRiskStatus };

export const DEMO_STORE_EVENT = "acd-demo-store";

export type DemoStoreEventDetail = { action: Action; at: number };

export type DemoStoreListener = (detail: DemoStoreEventDetail) => void;

const listeners = new Set<DemoStoreListener>();

/** Subscribe to store actions (works in tests and the browser). Returns unsubscribe. */
export function subscribeDemoStore(fn: DemoStoreListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function emitDemoStore(action: Action): void {
  const detail: DemoStoreEventDetail = { action, at: Date.now() };
  listeners.forEach((fn) => fn(detail));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DEMO_STORE_EVENT, { detail }));
  }
}

export const seeds = seedState;

/* -------------------- action creators (no side effects) -------------------- */

export function resetAction(): Action {
  return { type: "RESET" };
}

export function setActiveProject(id: ProjectId): Action {
  return { type: "SET_ACTIVE_PROJECT", id };
}

/** Builders take the current state slice so they stay pure and testable. Prefer `useDemoStore()`. */
export function addLeadTo(state: DemoState, lead: Lead): Action {
  const cur = state.projects[state.activeProjectId].assistant.leads;
  if (cur.some((l) => l.id === lead.id)) return { type: "ASSISTANT_PATCH", patch: {} };
  return { type: "ASSISTANT_PATCH", patch: { leads: [...cur, lead] } };
}

export function logCallTo(state: DemoState, record: CallRecord): Action {
  const cur = state.projects[state.activeProjectId].assistant.calls;
  if (cur.some((c) => c.id === record.id)) return { type: "ASSISTANT_PATCH", patch: {} };
  return { type: "ASSISTANT_PATCH", patch: { calls: [...cur, record] } };
}

export function bookSlotTo(state: DemoState, slotId: string): Action {
  const cur = state.projects[state.activeProjectId].assistant.bookings;
  if (cur.includes(slotId)) return { type: "ASSISTANT_PATCH", patch: {} };
  return { type: "ASSISTANT_PATCH", patch: { bookings: [...cur, slotId] } };
}

export function approveEstimate(projectId: ProjectId): Action {
  return { type: "EST_PATCH", projectId, patch: { proposal: "approved" } };
}

export function draftEstimate(projectId: ProjectId): Action {
  return { type: "EST_PATCH", projectId, patch: { proposal: "draft" } };
}

export function assignTaskTo(state: DemoState, projectId: ProjectId, input: { title: string; assignee: string; due?: string }): Action {
  const tasks = state.projects[projectId].pm.tasks;
  const n = tasks.length + 1;
  const task: Task = {
    id: `T-${n}`,
    title: input.title,
    assignee: input.assignee,
    due: input.due ?? addDays(DEMO_TODAY, 2),
    status: "draft",
  };
  return { type: "PM_PATCH", projectId, patch: { tasks: [...tasks, task] } };
}

export function acknowledgeAlertTo(state: DemoState, projectId: ProjectId, riskId: string): Action {
  const cur = state.projects[projectId].pm.reviewedRiskIds;
  if (cur.includes(riskId)) return { type: "PM_PATCH", projectId, patch: {} };
  return { type: "PM_PATCH", projectId, patch: { reviewedRiskIds: [...cur, riskId] } };
}

export function flagRisk(projectId: ProjectId, riskId: string): Action {
  return { type: "DOCS_RISK_STATUS", projectId, riskId, status: "flagged" };
}

export function acceptRisk(projectId: ProjectId, riskId: string): Action {
  return { type: "DOCS_RISK_STATUS", projectId, riskId, status: "accepted" };
}

export function setRiskStatus(projectId: ProjectId, riskId: string, status: DocRiskStatus): Action {
  return { type: "DOCS_RISK_STATUS", projectId, riskId, status };
}

export function decideOpportunity(oppId: string, decision: "approved" | "rejected"): Action {
  return { type: "BD_DECIDE", oppId, decision };
}

/** Prefix for opportunity rows derived from EA leads so they never collide with catalog ids. */
export const INBOUND_OPP_PREFIX = "INBOUND-";

export function inboundOpportunityId(leadId: string): string {
  return `${INBOUND_OPP_PREFIX}${leadId}`;
}

/** Shape BD renders as a new inbound opportunity in the table/pipeline. */
export interface InboundOpportunity {
  id: string;
  title: string;
  stage: "discovery";
  inbound: true;
  leadId: string;
  caller: string;
  scope: string;
  location: string;
  budget: string;
  contact: string;
  source: Lead["source"];
}

export function leadToInboundOpportunity(lead: Lead): InboundOpportunity {
  const title =
    lead.scope && lead.scope !== "Unknown" ? `${lead.caller} — ${lead.scope}` : `${lead.caller} (inbound lead)`;
  return {
    id: inboundOpportunityId(lead.id),
    title,
    stage: "discovery",
    inbound: true,
    leadId: lead.id,
    caller: lead.caller,
    scope: lead.scope,
    location: lead.location,
    budget: lead.budget,
    contact: lead.contact,
    source: lead.source,
  };
}

export function leadsAsInboundOpportunities(leads: Lead[]): InboundOpportunity[] {
  return leads.map(leadToInboundOpportunity);
}

export function riskStatusOf(s: DemoState, riskId: string, projectId?: ProjectId): DocRiskStatus {
  const id = projectId ?? s.activeProjectId;
  return s.projects[id].docs.riskStatus[riskId] ?? "open";
}

/* -------------------- selectors (re-exported + a few helpers) -------------------- */

export const select = {
  activeProject,
  activeEstimate,
  activeDocs,
  activeProjectLabel,
  estimateFor,
  followUpsAwaiting,
  launchMetrics,
  bdHubKpi,
  newLeadCount,
  inboundLeadCount,
  qualifiedCount,
  firmWideQualified,
  projectQualified,
  effectiveProgress,
  overallProgress,
  projectPhase,
  storyFlags,
  storyProgress,
  leads: (s: DemoState) => s.projects[s.activeProjectId].assistant.leads,
  bookings: (s: DemoState) => s.projects[s.activeProjectId].assistant.bookings,
  calls: (s: DemoState) => s.projects[s.activeProjectId].assistant.calls,
  tasks: (s: DemoState, id?: ProjectId) => s.projects[id ?? s.activeProjectId].pm.tasks,
  riskStatus: (s: DemoState, riskId: string, id?: ProjectId) => riskStatusOf(s, riskId, id),
  riskStatusMap: (s: DemoState, id?: ProjectId) => s.projects[id ?? s.activeProjectId].docs.riskStatus,
  inboundOpportunities: (s: DemoState, id?: ProjectId) =>
    leadsAsInboundOpportunities((id ? s.projects[id] : s.projects[s.activeProjectId]).assistant.leads),
};

/* -------------------- React hook -------------------- */

export function useDemoStore() {
  const ctx = useDemo();
  const dispatch = useCallback(
    (action: Action) => {
      ctx.dispatch(action);
      emitDemoStore(action);
    },
    [ctx],
  );

  return useMemo(() => {
    const s = ctx.state;
    const pid = s.activeProjectId;
    return {
      state: s,
      hydrated: ctx.hydrated,
      resetDemo: ctx.resetDemo,
      resetMessage: ctx.resetMessage,
      dispatch,
      setActiveProject: (id: ProjectId) => dispatch(setActiveProject(id)),
      addLead: (lead: Lead) => dispatch(addLeadTo(s, lead)),
      logCall: (record: CallRecord) => dispatch(logCallTo(s, record)),
      bookSlot: (slotId: string) => dispatch(bookSlotTo(s, slotId)),
      approveEstimate: (projectId: ProjectId = pid) => dispatch(approveEstimate(projectId)),
      draftEstimate: (projectId: ProjectId = pid) => dispatch(draftEstimate(projectId)),
      assignTask: (input: { title: string; assignee: string; due?: string }, projectId: ProjectId = pid) =>
        dispatch(assignTaskTo(s, projectId, input)),
      acknowledgeAlert: (riskId: string, projectId: ProjectId = pid) => dispatch(acknowledgeAlertTo(s, projectId, riskId)),
      flagRisk: (riskId: string, projectId: ProjectId = pid) => dispatch(flagRisk(projectId, riskId)),
      acceptRisk: (riskId: string, projectId: ProjectId = pid) => dispatch(acceptRisk(projectId, riskId)),
      setRiskStatus: (riskId: string, status: DocRiskStatus, projectId: ProjectId = pid) =>
        dispatch(setRiskStatus(projectId, riskId, status)),
      decideOpportunity: (oppId: string, decision: "approved" | "rejected") => dispatch(decideOpportunity(oppId, decision)),
      select,
    };
  }, [ctx.state, ctx.hydrated, ctx.resetDemo, ctx.resetMessage, dispatch]);
}

export type DemoStore = ReturnType<typeof useDemoStore>;
