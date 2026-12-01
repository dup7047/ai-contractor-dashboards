import { opportunities } from "@/data/opportunities";
import { risks, risksForProject } from "@/data/risks";
import { projects } from "@/data/projects";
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
    commsHandled: s.global.assistant.leads.some((l) => l.source === "simulated-call"),
  };
}

export function storyProgress(s: DemoState): number {
  return Object.values(storyFlags(s)).filter(Boolean).length;
}

export function qualifiedCount(s: DemoState): number {
  return opportunities.filter((o) => o.fitScore >= 85 && s.global.bd.decisions[o.id] !== "rejected").length;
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
  return s.global.assistant.followUps.filter((f) => f.status === "draft").length;
}

export function newLeadCount(s: DemoState): number {
  return s.global.assistant.leads.length;
}

/** Live metric text for each launch tile. Estimation, PM and Documents follow the Active project. */
export function launchMetrics(s: DemoState): Record<"bd" | "estimation" | "pm" | "documents" | "assistant" | "roi", string> {
  const p = projects.find((x) => x.id === s.activeProjectId) ?? projects[0];
  const own = risksForProject(s.activeProjectId).filter((r) => r.projectId === s.activeProjectId).length;
  return {
    bd: `${qualifiedCount(s)} qualified opportunities`,
    estimation: `${formatCurrency(estimateFor(s, s.activeProjectId).bid)} draft bid`,
    pm: `${projects.length} active projects · ${p.id} ${p.percentComplete}% complete`,
    documents: `${risks.length} risks identified · ${own} on ${p.id}`,
    assistant: `${newLeadCount(s)} new customer leads`,
    roi: "View AI impact & ROI",
  };
}
