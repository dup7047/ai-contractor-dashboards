import type { GanttTask, PortfolioDeadline, ProgressItem, ProjectId } from "./types";

export const progressItems: ProgressItem[] = [
  { key: "demolition", label: "Demolition", percent: 100, note: "Complete", tone: "ok" },
  { key: "electrical", label: "Electrical", percent: 50, note: "Floor 2 complete", tone: "neutral" },
  { key: "plumbing", label: "Plumbing", percent: 80, note: "80%", tone: "neutral" },
  { key: "drywall", label: "Drywall", percent: 0, note: "Delayed 3 days", tone: "warn" },
  { key: "hvac", label: "HVAC ductwork", percent: 60, note: "60%", tone: "neutral" },
  { key: "finishing", label: "Interior finishing", percent: 0, note: "Blocked by drywall", tone: "warn" },
  { key: "flooring", label: "Flooring", percent: 0, note: "Not started", tone: "neutral" },
  { key: "punch", label: "Punch list", percent: 0, note: "Not started", tone: "neutral" },
];

const baseTasks: GanttTask[] = [
  { id: "demo", name: "Demolition", start: "2026-11-02", end: "2026-11-20" },
  { id: "electrical", name: "Electrical rough-in", start: "2026-11-16", end: "2027-01-08" },
  { id: "plumbing", name: "Plumbing", start: "2026-11-16", end: "2026-12-18" },
  { id: "hvac", name: "HVAC ductwork", start: "2026-11-23", end: "2027-01-05" },
  { id: "drywall", name: "Drywall", start: "2026-12-04", end: "2027-01-08", delayedDays: 3 },
  { id: "finishing", name: "Interior finishing", start: "2027-01-11", end: "2027-02-12", dependsOn: "drywall" },
  { id: "flooring", name: "Flooring", start: "2027-02-01", end: "2027-02-19" },
  { id: "punch", name: "Punch list", start: "2027-02-15", end: "2027-02-26" },
];

export const ganttTasks: Record<ProjectId, GanttTask[]> = {
  "AT-001": baseTasks,
  "AT-002": baseTasks.map((t) => ({ ...t, delayedDays: undefined, dependsOn: t.dependsOn })).slice(0, 7),
  "AT-003": baseTasks.slice(2).map((t) => ({ ...t, delayedDays: undefined })),
};

/** 12 deadlines within 14 days of DEMO_TODAY (2026-12-01). */
export const portfolioDeadlines: PortfolioDeadline[] = [
  { id: "D1", projectId: "AT-001", label: "Drywall delivery", date: "2026-12-04" },
  { id: "D2", projectId: "AT-004", label: "HVAC submittal", date: "2026-12-05" },
  { id: "D3", projectId: "AT-002", label: "Framing inspection", date: "2026-12-07" },
  { id: "D4", projectId: "AT-003", label: "Flooring install", date: "2026-12-09" },
  { id: "D5", projectId: "AT-006", label: "Final inspection", date: "2026-12-10" },
  { id: "D6", projectId: "AT-005", label: "Punch list walk", date: "2026-12-11" },
  { id: "D7", projectId: "AT-008", label: "Permit submission", date: "2026-12-12" },
  { id: "D8", projectId: "AT-007", label: "Permit pickup", date: "2026-12-14" },
  { id: "D9", projectId: "AT-001", label: "Electrical inspection", date: "2026-12-08" },
  { id: "D10", projectId: "AT-004", label: "Ductwork mock-up", date: "2026-12-09" },
  { id: "D11", projectId: "AT-006", label: "Owner walkthrough", date: "2026-12-13" },
  { id: "D12", projectId: "AT-002", label: "Plumbing rough-in sign-off", date: "2026-12-15" },
];

export const seedTasks = [
  { id: "T-1", title: "Confirm elevator reservation for Dec 4", assignee: "Project manager", due: "2026-12-03", status: "open" as const },
  { id: "T-2", title: "Collect electrical inspection checklist", assignee: "Voltline Electric", due: "2026-12-07", status: "open" as const },
];
