import type { Risk } from "./types";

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
