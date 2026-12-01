import type { Project, ProjectId } from "./types";

export const projects: Project[] = [
  { id: "AT-001", name: "Midtown office renovation", location: "Midtown Manhattan", sqft: 5000, phase: "Rough-in", percentComplete: 46, nextDeadline: "2026-12-04", nextDeadlineLabel: "Drywall delivery", client: "Harborview Office Partners (fictional)", risk: "High", selectable: true },
  { id: "AT-002", name: "Brooklyn brownstone renovation", location: "Park Slope, Brooklyn", sqft: 4200, phase: "Framing", percentComplete: 32, nextDeadline: "2026-12-07", nextDeadlineLabel: "Framing inspection", client: "Larkspur Family Trust (fictional)", risk: "None", selectable: true },
  { id: "AT-003", name: "Long Island City showroom refresh", location: "Long Island City, Queens", sqft: 3000, phase: "Finishes", percentComplete: 71, nextDeadline: "2026-12-09", nextDeadlineLabel: "Flooring install", client: "Skyline Motors (fictional)", risk: "None", selectable: true },
  { id: "AT-004", name: "Chelsea tenant build-out", location: "Chelsea, Manhattan", sqft: 6500, phase: "MEP rough-in", percentComplete: 38, nextDeadline: "2026-12-05", nextDeadlineLabel: "HVAC submittal", client: "Pinecrest Realty (fictional)", risk: "Medium", selectable: false },
  { id: "AT-005", name: "Astoria clinic fit-out", location: "Astoria, Queens", sqft: 3800, phase: "Closeout", percentComplete: 92, nextDeadline: "2026-12-11", nextDeadlineLabel: "Punch list walk", client: "Astoria Care Partners (fictional)", risk: "None", selectable: false },
  { id: "AT-006", name: "Bronx distribution office", location: "Hunts Point, Bronx", sqft: 8000, phase: "Finishes", percentComplete: 64, nextDeadline: "2026-12-10", nextDeadlineLabel: "Final inspection", client: "Eastgate Logistics (fictional)", risk: "Medium", selectable: false },
  { id: "AT-007", name: "Hoboken restaurant build-out", location: "Hoboken, NJ", sqft: 2400, phase: "Demolition", percentComplete: 12, nextDeadline: "2026-12-14", nextDeadlineLabel: "Permit pickup", client: "Harbor Table Group (fictional)", risk: "None", selectable: false },
  { id: "AT-008", name: "Staten Island credit union", location: "St. George, Staten Island", sqft: 2900, phase: "Design", percentComplete: 6, nextDeadline: "2026-12-12", nextDeadlineLabel: "Permit submission", client: "Harbor Savings Credit Union (fictional)", risk: "None", selectable: false },
];

export const PROJECT_IDS: ProjectId[] = ["AT-001", "AT-002", "AT-003"];

export const estimateSeeds: Record<ProjectId, { sqft: number; finish: "standard" | "premium"; markupPct: number }> = {
  "AT-001": { sqft: 5000, finish: "standard", markupPct: 15 },
  "AT-002": { sqft: 4200, finish: "premium", markupPct: 18 },
  "AT-003": { sqft: 3000, finish: "standard", markupPct: 15 },
};

/** Per-project estimate type (proposal wording). */
export const projectTypeById: Record<ProjectId, string> = {
  "AT-001": "Commercial office renovation",
  "AT-002": "Residential renovation",
  "AT-003": "Showroom refresh",
};

export function projectById(id: string): Project {
  return projects.find((p) => p.id === id) ?? projects[0];
}
