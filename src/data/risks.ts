import type { ProjectId, Risk } from "./types";

export const risks: Risk[] = [
  {
    id: "R-1", projectId: "AT-001", title: "Drywall delivery delayed 3 days", severity: "high",
    evidence: ["Supplier notice dated Nov 30 moves delivery from Dec 1 to Dec 4.", "Drywall has 0% progress and blocks Interior finishing."],
    affectedTasks: ["Drywall", "Interior finishing", "Flooring"],
    suggestedAction: "Confirm revised drywall delivery date with the supplier and evaluate schedule impact on finishing.",
  },
  {
    id: "R-2", projectId: "AT-004", title: "HVAC submittal pending", severity: "medium",
    evidence: ["Submittal due Dec 5 has not been returned by the engineer.", "Long-lead rooftop unit needs approval before ordering."],
    affectedTasks: ["HVAC equipment order", "Mechanical rough-in"],
    suggestedAction: "Request engineer review status and escalate if no response by Dec 3.",
  },
  {
    id: "R-3", projectId: "AT-006", title: "Inspection reschedule", severity: "medium",
    evidence: ["City inspector offered Dec 14 instead of Dec 10.", "Closeout milestones depend on the final inspection."],
    affectedTasks: ["Final inspection", "Certificate of occupancy"],
    suggestedAction: "Accept the new slot and notify the client of the revised closeout date.",
  },
];

/** Project-specific risks shown first in that project's PM list. AT-001's are the firm-wide R-1. */
export const projectRisks: Record<ProjectId, Risk[]> = {
  "AT-001": [],
  "AT-002": [
    {
      id: "R-4", projectId: "AT-002", title: "Window delivery delayed 2 days", severity: "medium",
      evidence: ["Supplier notice dated Nov 30 moves delivery from Dec 3 to Dec 5.", "Window openings block insulation and envelope closeout."],
      affectedTasks: ["Window install", "Insulation", "Envelope closeout"],
      suggestedAction: "Confirm revised window delivery with the supplier and re-check the framing inspection slot on Dec 7.",
    },
  ],
  "AT-003": [
    {
      id: "R-5", projectId: "AT-003", title: "Flooring install window is tight", severity: "low",
      evidence: ["Flooring crew arrives Dec 9 and showroom reopening is fixed for Jan 15.", "Subfloor leveling is excluded from supplier B."],
      affectedTasks: ["Flooring install", "Display fixtures", "Signage"],
      suggestedAction: "Hold supplier C and confirm leveling scope before Dec 9.",
    },
  ],
};

/** Risks for the PM view of a project: its own first, then the firm-wide list. */
export function risksForProject(id: ProjectId): Risk[] {
  return [...projectRisks[id], ...risks];
}
