import { calls } from "@/data/calls";
import { followUps } from "@/data/followUps";
import { leads } from "@/data/leads";
import { estimateSeeds, PROJECT_IDS } from "@/data/projects";
import { seedTasksByProject } from "@/data/schedule";
import { siteNoteSeeds } from "@/data/siteNotes";
import type { DemoState, GlobalState, ProjectId, ProjectState } from "./types";

export function seedGlobal(): GlobalState {
  return {
    bd: {
      filters: { type: "", location: "", min: null, max: null, keywords: [] },
      query: "",
      selectedOppId: "OPP-001",
      decisions: {},
      outreach: null,
    },
    assistant: {
      call: null,
      leads: leads.map((l) => ({ ...l })),
      calls: calls.map((c) => ({ ...c })),
      bookings: [],
      followUps: followUps.map((f) => ({ ...f })),
    },
  };
}

export function seedProject(id: ProjectId): ProjectState {
  const e = estimateSeeds[id];
  return {
    estimate: { sqft: e.sqft, finish: e.finish, markupPct: e.markupPct, overrides: {}, selectedQuoteId: null, proposal: "none" },
    pm: {
      siteNote: siteNoteSeeds[id],
      report: null,
      reviewedRiskIds: [],
      inspectedRiskId: null,
      tasks: seedTasksByProject[id].map((t) => ({ ...t })),
    },
    docs: { source: "sample", analyzed: false, activeClauseId: null, qa: [], notice: { status: "none" } },
  };
}

export function seedState(): DemoState {
  return {
    activeProjectId: "AT-001",
    global: seedGlobal(),
    projects: Object.fromEntries(PROJECT_IDS.map((id) => [id, seedProject(id)])) as Record<ProjectId, ProjectState>,
  };
}
