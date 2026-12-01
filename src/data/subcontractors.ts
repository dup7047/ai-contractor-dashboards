import type { Subcontractor } from "./types";

export const subcontractors: Subcontractor[] = [
  { id: "S-1", trade: "Electrical", company: "Voltline Electric (fictional)", crew: 4, tasks: "Rough-in floors 2-3, panel schedule", status: "On site" },
  { id: "S-2", trade: "Plumbing", company: "Bluewater Plumbing (fictional)", crew: 3, tasks: "Supply and waste rough-in, pantry fixtures", status: "On site" },
  { id: "S-3", trade: "Drywall", company: "Cornerstone Drywall (fictional)", crew: 5, tasks: "Framing and board, Level 4 finish", status: "Waiting on delivery" },
  { id: "S-4", trade: "HVAC", company: "Northwind Mechanical (fictional)", crew: 3, tasks: "Ductwork modifications", status: "On site" },
  { id: "S-5", trade: "Flooring", company: "Keystone Floors (fictional)", crew: 2, tasks: "Carpet tile and LVT", status: "Scheduled Feb" },
  { id: "S-6", trade: "Painting", company: "Brightcoat Painters (fictional)", crew: 4, tasks: "Prime and finish coats", status: "Scheduled Feb" },
];
