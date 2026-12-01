import type { Lead, ProjectId } from "./types";

const at001: Lead[] = [
  { id: "L-101", caller: "Restaurant owner", scope: "2,400 sq. ft. build-out", location: "Hoboken", timeline: "March", budget: "Unknown", contact: "201-555-0111", nextStep: "Estimate requested", source: "seed" },
  { id: "L-102", caller: "Homeowner", scope: "Kitchen and bath renovation", location: "Park Slope", timeline: "Spring", budget: "$150k to $200k", contact: "718-555-0122", nextStep: "Site visit pending", source: "seed" },
  { id: "L-103", caller: "Clinic administrator", scope: "3,800 sq. ft. clinic", location: "Astoria", timeline: "Unknown", budget: "Unknown", contact: "718-555-0133", nextStep: "Awaiting call back", source: "seed" },
  { id: "L-104", caller: "Commercial property manager", scope: "5,000 sq. ft. office", location: "Manhattan", timeline: "Unknown", budget: "Unknown", contact: "212-555-0104", nextStep: "Consultation requested", source: "seed" },
];

const at002: Lead[] = [
  { id: "L-201", caller: "Marisol Quintero (Brownstone owner)", scope: "Parlor-floor kitchen relocation", location: "Park Slope", timeline: "April", budget: "$220k to $260k", contact: "718-555-0171", nextStep: "Consultation booked (mock): Tue, Dec 8 · 11:30 AM", source: "seed" },
  { id: "L-202", caller: "Theodore Ashgrove (Landlord)", scope: "Two-unit garden-level conversion", location: "Carroll Gardens", timeline: "Summer", budget: "$300k to $340k", contact: "718-555-0172", nextStep: "Site visit pending", source: "seed" },
  { id: "L-203", caller: "Wren Hollis (Architect)", scope: "Rear extension and roof deck", location: "Windsor Terrace", timeline: "Unknown", budget: "$350k to $420k", contact: "929-555-0173", nextStep: "Consultation requested", source: "seed" },
];

const at003: Lead[] = [
  { id: "L-301", caller: "Priya Nandakumar (Dealer principal)", scope: "6,000 sq. ft. EV showroom wing", location: "Long Island City", timeline: "January", budget: "$800k to $900k", contact: "718-555-0181", nextStep: "Consultation booked (mock): Mon, Dec 7 · 8:30 AM", source: "seed" },
  { id: "L-302", caller: "Desmond Okafor (Facilities lead)", scope: "Service-bay epoxy flooring", location: "Sunnyside", timeline: "February", budget: "$90k to $120k", contact: "347-555-0182", nextStep: "Consultation booked (mock): Wed, Dec 9 · 12:00 PM", source: "seed" },
  { id: "L-303", caller: "Ingrid Solheim (Brand manager)", scope: "Lobby signage and lighting refresh", location: "Astoria", timeline: "March", budget: "$60k to $75k", contact: "718-555-0183", nextStep: "Estimate requested", source: "seed" },
  { id: "L-304", caller: "Caleb Rutherford (Fleet buyer)", scope: "Delivery-bay canopy", location: "Queens", timeline: "Unknown", budget: "Unknown", contact: "917-555-0184", nextStep: "Awaiting call back", source: "seed" },
  { id: "L-305", caller: "Yuki Tanabe (Property manager)", scope: "Parking-level restriping and lighting", location: "Long Island City", timeline: "Spring", budget: "$45k to $55k", contact: "646-555-0185", nextStep: "Consultation requested", source: "seed" },
];

export const leads: Lead[] = at001;
export const leadsByProject: Record<ProjectId, Lead[]> = { "AT-001": at001, "AT-002": at002, "AT-003": at003 };
/** First lead number per project: new simulated-call leads continue from here. */
export const leadBase: Record<ProjectId, number> = { "AT-001": 101, "AT-002": 201, "AT-003": 301 };
