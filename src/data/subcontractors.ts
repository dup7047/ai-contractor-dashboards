import type { ProjectId, Subcontractor } from "./types";

const at1: Subcontractor[] = [
  { id: "S-1", trade: "Electrical", company: "Voltline Electric (fictional)", crew: 4, tasks: "Rough-in floors 2-3, panel schedule", status: "On site" },
  { id: "S-2", trade: "Plumbing", company: "Bluewater Plumbing (fictional)", crew: 3, tasks: "Supply and waste rough-in, pantry fixtures", status: "On site" },
  { id: "S-3", trade: "Drywall", company: "Cornerstone Drywall (fictional)", crew: 5, tasks: "Framing and board, Level 4 finish", status: "Waiting on delivery" },
  { id: "S-4", trade: "HVAC", company: "Northwind Mechanical (fictional)", crew: 3, tasks: "Ductwork modifications", status: "On site" },
  { id: "S-5", trade: "Flooring", company: "Keystone Floors (fictional)", crew: 2, tasks: "Carpet tile and LVT", status: "Scheduled Feb" },
  { id: "S-6", trade: "Painting", company: "Brightcoat Painters (fictional)", crew: 4, tasks: "Prime and finish coats", status: "Scheduled Feb" },
];

export const subcontractors: Subcontractor[] = at1;

export const subcontractorsByProject: Record<ProjectId, Subcontractor[]> = {
  "AT-001": at1,
  "AT-002": [
    { id: "S-1", trade: "Framing", company: "Redhook Framing Crew (fictional)", crew: 6, tasks: "Party-wall and floor framing", status: "On site" },
    { id: "S-2", trade: "Glazing", company: "Park Slope Glazing (fictional)", crew: 3, tasks: "Window and door units", status: "Waiting on delivery" },
    { id: "S-3", trade: "Plumbing", company: "Bluewater Plumbing (fictional)", crew: 2, tasks: "Rough plumbing stack, floors 1-2", status: "On site" },
    { id: "S-4", trade: "Electrical", company: "Voltline Electric (fictional)", crew: 3, tasks: "Rough-in and panel upgrade", status: "Scheduled Dec" },
    { id: "S-5", trade: "Insulation", company: "Coldspring Insulation (fictional)", crew: 3, tasks: "Envelope and party-wall insulation", status: "Scheduled Jan" },
    { id: "S-6", trade: "Millwork", company: "Gowanus Millwork (fictional)", crew: 4, tasks: "Stair, cabinetry and trim", status: "Scheduled Mar" },
  ],
  "AT-003": [
    { id: "S-1", trade: "Flooring", company: "Queensboro Flooring (fictional)", crew: 4, tasks: "Polished concrete and LVT", status: "Scheduled Dec 9" },
    { id: "S-2", trade: "Painting", company: "Brightcoat Painters (fictional)", crew: 3, tasks: "Walls and front glass wall touch-ups", status: "On site" },
    { id: "S-3", trade: "Electrical", company: "Voltline Electric (fictional)", crew: 2, tasks: "Lighting tracks and panel", status: "Complete" },
    { id: "S-4", trade: "Ceiling", company: "Gridline Ceilings (fictional)", crew: 3, tasks: "Ceiling grid and tiles", status: "Complete" },
    { id: "S-5", trade: "Signage", company: "Skyline Signworks (fictional)", crew: 2, tasks: "Exterior and interior signage", status: "Scheduled Jan" },
    { id: "S-6", trade: "Display fixtures", company: "Showcase Fixtures (fictional)", crew: 3, tasks: "Plinths and display stands", status: "Scheduled Dec 21" },
  ],
};
