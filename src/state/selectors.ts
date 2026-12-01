import { opportunities } from "@/data/opportunities";
import { risks, risksForProject } from "@/data/risks";
import { projects } from "@/data/projects";
import { effectiveProgressItems, hasTaskProgress, overallFromItems, derivedPhase } from "@/data/schedule";
import { computeEstimate } from "@/lib/estimator";
import { formatCurrency } from "@/lib/format";
import type { DemoState, ProjectId } from "./types";

export interface StoryFlags {
  discovered: boolean;
  estimated: boolean;
  contractReviewed: boolean;
  tracked: boolean;
  commsHandled: boolean;
}

export function storyFlags(s: DemoState): StoryFlags {
  return {
    discovered: s.global.bd.decisions["OPP-001"] === "approved",
    estimated: s.projects["AT-001"].estimate.proposal !== "none",
    contractReviewed: s.projects["AT-001"].docs.analyzed,
    tracked: s.projects["AT-001"].pm.report !== null,
    commsHandled: s.projects["AT-001"].assistant.leads.some((l) => l.source === "simulated-call"),
  };
}

export function storyProgress(s: DemoState): number {
  return Object.values(storyFlags(s)).filter(Boolean).length;
}

/** Firm-wide catalog qualified count (landing page only). */
export function firmWideQualified(s: DemoState): number {
  return opportunities.filter((o) => o.fitScore >= 85 && s.global.bd.decisions[o.id] !== "rejected").length;
}
export const qualifiedCount = firmWideQualified;

/** Project-scoped qualified count; matches the BD module KPI (linked opportunities plus inbound EA leads). */
export function projectQualified(s: DemoState, id: ProjectId = s.activeProjectId): number {
  // Inbound EA leads carry fitScore 0 on BD, so they never count as qualified.
  return opportunities.filter((o) => o.linkedProjectId === id && o.fitScore >= 85 && s.global.bd.decisions[o.id] !== "rejected").length;
}

export function effectiveProgress(s: DemoState, id: ProjectId = s.activeProjectId) {
  return effectiveProgressItems(id, s.projects[id].pm.progressEdits);
}

/** Overall % for a project: task progress for featured projects, catalog value otherwise. */
export function overallProgress(s: DemoState, id: ProjectId | string = s.activeProjectId): number {
  const p = projects.find((x) => x.id === id) ?? projects[0];
  return hasTaskProgress(p.id) ? overallFromItems(effectiveProgress(s, p.id)) : p.percentComplete;
}

export function projectPhase(s: DemoState, id: ProjectId | string = s.activeProjectId): string {
  const p = projects.find((x) => x.id === id) ?? projects[0];
  return hasTaskProgress(p.id) ? derivedPhase(p.id, p.phase, s.projects[p.id].pm.progressEdits) : p.phase;
}

export const activeProject = (s: DemoState) => s.projects[s.activeProjectId];
export const activeEstimate = (s: DemoState) => activeProject(s).estimate;
export const activeDocs = (s: DemoState) => activeProject(s).docs;

export function estimateFor(s: DemoState, id: ProjectId) {
  const e = s.projects[id].estimate;
  return computeEstimate(e.sqft, e.finish, e.markupPct, e.overrides);
}

export function activeProjectLabel(s: DemoState): string {
  const p = projects.find((x) => x.id === s.activeProjectId)!;
  return `Project ${p.id} · ${p.name}`;
}

export function followUpsAwaiting(s: DemoState): number {
  return activeProject(s).assistant.followUps.filter((f) => f.status === "draft").length;
}

export function newLeadCount(s: DemoState): number {
  return activeProject(s).assistant.leads.length;
}

/** EA leads shown as inbound opportunities on BD and counted on the hub BD tile. */
export function inboundLeadCount(s: DemoState): number {
  return newLeadCount(s);
}

/** Hub BD KPI: qualified pipeline plus inbound EA leads. */
export function bdHubKpi(s: DemoState): string {
  const inbound = inboundLeadCount(s);
  const qualified = projectQualified(s);
  if (inbound > 0) return `${qualified} qualified · ${inbound} inbound for ${s.activeProjectId}`;
  return `${qualified} qualified opportunities`;
}

/** Live metric text for each launch tile. Estimation, PM and Documents follow the Active project. */
export function launchMetrics(s: DemoState): Record<"bd" | "estimation" | "pm" | "documents" | "assistant" | "roi", string> {
  const p = projects.find((x) => x.id === s.activeProjectId) ?? projects[0];
  const own = risksForProject(s.activeProjectId).filter((r) => r.projectId === s.activeProjectId).length;
  return {
    bd: bdHubKpi(s),
    estimation: `${formatCurrency(estimateFor(s, s.activeProjectId).bid)} draft bid`,
    pm: `${projects.length} in portfolio · ${p.id} ${overallProgress(s, p.id)}% complete`,
    documents: `${risks.length} open risks across ${projects.length} projects · ${own} on ${p.id}`,
    assistant: `${newLeadCount(s)} new customer leads for ${p.id}`,
    roi: "View AI impact & ROI",
  };
}
