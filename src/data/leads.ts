import type { Lead } from "./types";

export const leads: Lead[] = [
  { id: "L-101", caller: "Restaurant owner", scope: "2,400 sq. ft. build-out", location: "Hoboken", timeline: "March", budget: "Unknown", contact: "201-555-0111", nextStep: "Estimate requested", source: "seed" },
  { id: "L-102", caller: "Homeowner", scope: "Kitchen and bath renovation", location: "Park Slope", timeline: "Spring", budget: "$150k to $200k", contact: "718-555-0122", nextStep: "Site visit pending", source: "seed" },
  { id: "L-103", caller: "Clinic administrator", scope: "3,800 sq. ft. clinic", location: "Astoria", timeline: "Unknown", budget: "Unknown", contact: "718-555-0133", nextStep: "Awaiting call back", source: "seed" },
  { id: "L-104", caller: "Commercial property manager", scope: "5,000 sq. ft. office", location: "Manhattan", timeline: "Unknown", budget: "Unknown", contact: "212-555-0104", nextStep: "Consultation requested", source: "seed" },
];
