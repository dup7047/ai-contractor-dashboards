import type { GanttTask, PortfolioDeadline, ProgressItem, ProjectId, Task } from "./types";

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
  "AT-002": [
    { id: "demo", name: "Demolition", start: "2026-11-02", end: "2026-11-13", group: "Core & shell" },
    { id: "framing", name: "Structural framing", start: "2026-11-09", end: "2026-12-11", group: "Core & shell" },
    { id: "windows", name: "Window and door openings", start: "2026-12-03", end: "2026-12-18", delayedDays: 2, group: "Core & shell" },
    { id: "plumbing", name: "Rough plumbing", start: "2026-12-07", end: "2027-01-08", group: "Systems" },
    { id: "electrical", name: "Electrical rough-in", start: "2026-12-14", end: "2027-01-22", group: "Systems" },
    { id: "insulation", name: "Insulation", start: "2027-01-11", end: "2027-01-29", dependsOn: "windows", group: "Systems" },
    { id: "drywall", name: "Drywall", start: "2027-02-01", end: "2027-02-26", group: "Finishes" },
    { id: "millwork", name: "Millwork", start: "2027-03-01", end: "2027-03-19", group: "Finishes" },
    { id: "punch", name: "Punch list", start: "2027-03-15", end: "2027-03-26", group: "Finishes" },
  ],
  "AT-003": [
    { id: "demo", name: "Demolition", start: "2026-11-02", end: "2026-11-13", group: "Prep" },
    { id: "electrical", name: "Electrical", start: "2026-11-09", end: "2026-11-27", group: "Prep" },
    { id: "ceiling", name: "Ceiling grid", start: "2026-11-16", end: "2026-12-02", group: "Prep" },
    { id: "paint", name: "Paint", start: "2026-11-23", end: "2026-12-11", group: "Finishes" },
    { id: "flooring", name: "Flooring install", start: "2026-12-09", end: "2026-12-23", group: "Finishes" },
    { id: "fixtures", name: "Display fixtures", start: "2026-12-21", end: "2027-01-08", group: "Handover" },
    { id: "signage", name: "Signage", start: "2027-01-04", end: "2027-01-13", group: "Handover" },
    { id: "punch", name: "Punch list", start: "2027-01-11", end: "2027-01-14", group: "Handover" },
  ],
};

export const progressByProject: Record<ProjectId, ProgressItem[]> = {
  "AT-001": progressItems,
  "AT-002": [
    { key: "demolition", label: "Demolition", percent: 100, note: "Complete", tone: "ok" },
    { key: "framing", label: "Structural framing", percent: 60, note: "60%", tone: "neutral" },
    { key: "windows", label: "Windows and doors", percent: 0, note: "Delayed 2 days", tone: "warn" },
    { key: "plumbing", label: "Rough plumbing", percent: 40, note: "40%", tone: "neutral" },
    { key: "electrical", label: "Electrical rough-in", percent: 20, note: "20%", tone: "neutral" },
    { key: "insulation", label: "Insulation", percent: 0, note: "Not started", tone: "neutral" },
    { key: "millwork", label: "Millwork", percent: 0, note: "Not started", tone: "neutral" },
    { key: "punch", label: "Punch list", percent: 0, note: "Not started", tone: "neutral" },
  ],
  "AT-003": [
    { key: "demolition", label: "Demolition", percent: 100, note: "Complete", tone: "ok" },
    { key: "electrical", label: "Electrical", percent: 100, note: "Complete", tone: "ok" },
    { key: "ceiling", label: "Ceiling grid", percent: 100, note: "Complete", tone: "ok" },
    { key: "paint", label: "Paint", percent: 85, note: "85%", tone: "neutral" },
    { key: "flooring", label: "Flooring install", percent: 40, note: "Install starts Dec 9", tone: "neutral" },
    { key: "fixtures", label: "Display fixtures", percent: 0, note: "Not started", tone: "neutral" },
    { key: "signage", label: "Signage", percent: 0, note: "Not started", tone: "neutral" },
    { key: "punch", label: "Punch list", percent: 0, note: "Not started", tone: "neutral" },
  ],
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

export const seedTasksByProject: Record<ProjectId, Task[]> = {
  "AT-001": [
    { id: "T-1", title: "Confirm elevator reservation for Dec 4", assignee: "Project manager", due: "2026-12-03", status: "open" },
    { id: "T-2", title: "Collect electrical inspection checklist", assignee: "Voltline Electric", due: "2026-12-07", status: "open" },
  ],
  "AT-002": [
    { id: "T-1", title: "Book Brooklyn framing inspection for Dec 7", assignee: "Project manager", due: "2026-12-04", status: "open" },
    { id: "T-2", title: "Collect window delivery confirmation", assignee: "Park Slope Glazing (fictional)", due: "2026-12-05", status: "open" },
  ],
  "AT-003": [
    { id: "T-1", title: "Confirm flooring crew access for Dec 9", assignee: "Project manager", due: "2026-12-07", status: "open" },
    { id: "T-2", title: "Collect showroom fixture install schedule", assignee: "Skyline Motors facilities", due: "2026-12-08", status: "open" },
  ],
};
export const seedTasks = seedTasksByProject["AT-001"];


/* -------------------- derived progress (single source of truth) -------------------- */

/** Progress item key -> Gantt task id when they differ. */
const PROGRESS_TO_GANTT: Record<string, string> = { demolition: "demo" };
export const ganttIdForProgressKey = (key: string) => PROGRESS_TO_GANTT[key] ?? key;

const FEATURED: ProjectId[] = ["AT-001", "AT-002", "AT-003"];

/** Seed progress with PM edits applied. */
export function effectiveProgressItems(projectId: ProjectId, edits?: Record<string, number>): ProgressItem[] {
  return (progressByProject[projectId] ?? []).map((i) => {
    const e = edits?.[i.key];
    if (e === undefined || e === i.percent) return i;
    return { ...i, percent: e, note: e >= 100 ? "Complete" : `${e}%`, tone: e >= 100 ? ("ok" as const) : ("neutral" as const) };
  });
}

export function overallFromItems(items: ProgressItem[]): number {
  return items.length ? Math.round((items.reduce((s, i) => s + i.percent, 0) / items.length) * 10) / 10 : 0;
}

export const formatPercent = (n: number) => `${n}%`;

export const hasTaskProgress = (projectId: string): projectId is ProjectId => FEATURED.includes(projectId as ProjectId);

const firstIncomplete = (items: ProgressItem[]) => items.findIndex((i) => i.percent < 100);

/** Phase: static catalog value until edits move the first incomplete task. */
export function derivedPhase(projectId: ProjectId, seedPhase: string, edits?: Record<string, number>): string {
  const seed = progressByProject[projectId] ?? [];
  const items = effectiveProgressItems(projectId, edits);
  const idx = firstIncomplete(items);
  if (idx === firstIncomplete(seed)) return seedPhase;
  return idx === -1 ? "Complete" : items[idx].label;
}

/** Gantt tasks with progress and delay edits applied: completed tasks are never delayed. */
export function effectiveGanttTasks(projectId: ProjectId, edits?: Record<string, number>, delayEdits?: Record<string, number>): GanttTask[] {
  const items = effectiveProgressItems(projectId, edits);
  const done = new Set(items.filter((i) => i.percent >= 100).map((i) => ganttIdForProgressKey(i.key)));
  return ganttTasks[projectId].map((t) => {
    const d = delayEdits?.[t.id];
    const base = d === undefined ? t : { ...t, delayedDays: d || undefined };
    return done.has(t.id) && base.delayedDays ? { ...base, delayedDays: undefined } : base;
  });
}
