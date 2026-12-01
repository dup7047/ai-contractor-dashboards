import { callsByProject } from "@/data/calls";
import { followUpsByProject } from "@/data/followUps";
import { leadsByProject } from "@/data/leads";
import { estimateSeeds, PROJECT_IDS } from "@/data/projects";
import { seedTasksByProject } from "@/data/schedule";
import { bookingSeeds } from "@/data/slots";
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
    assistant: {
      call: null,
      leads: leadsByProject[id].map((l) => ({ ...l })),
      calls: callsByProject[id].map((c) => ({ ...c })),
      bookings: [...bookingSeeds[id]],
      followUps: followUpsByProject[id].map((f) => ({ ...f })),
      settings: { greeting: true, draft: true, voicemail: false, sms: false },
    },
    docs: { source: "sample", analyzed: false, activeClauseId: null, qa: [], notice: { status: "none" }, riskStatus: {} },
  };
}

export function seedState(): DemoState {
  return {
    activeProjectId: "AT-001",
    global: seedGlobal(),
    projects: Object.fromEntries(PROJECT_IDS.map((id) => [id, seedProject(id)])) as Record<ProjectId, ProjectState>,
  };
}
