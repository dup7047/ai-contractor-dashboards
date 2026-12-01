import type { CallRecord, CallTurn, ProjectId } from "./types";

function t(...lines: [("AI" | "Caller"), string][]): CallTurn[] {
  return lines.map(([speaker, text], i) => ({ speaker, text, offset: `00:${String(i * 12).padStart(2, "0")}` }));
}

const AI_GREETING = "Thanks for calling Atlas Construction. Who am I speaking with, and what's your role?";

type Row = [string, string, string, string, string, string, string][];

const raw001: Row = [
  ["C-001", "2026-11-24", "Restaurant owner", "Hoboken build-out inquiry", "Lead L-101 created", "2:10", "2,400 sq. ft. restaurant build-out in Hoboken"],
  ["C-002", "2026-11-24", "Homeowner", "Kitchen and bath renovation", "Lead L-102 created", "1:55", "kitchen and bath renovation in Park Slope"],
  ["C-003", "2026-11-25", "Vendor", "Supplier invoice question", "Routed to accounting", "0:48", "a question about an invoice"],
  ["C-004", "2026-11-25", "Clinic administrator", "Clinic fit-out inquiry", "Lead L-103 created", "2:32", "3,800 sq. ft. clinic in Astoria"],
  ["C-005", "2026-11-27", "Job applicant", "Carpentry position question", "Referred to HR", "0:40", "an open carpentry position"],
  ["C-006", "2026-11-30", "Commercial property manager", "Office renovation inquiry", "Lead L-104 created", "2:21", "5,000 sq. ft. office in Manhattan"],
  ["C-007", "2026-11-30", "Architect", "Drawing set request", "Follow-up drafted", "1:12", "a request for the drawing set"],
  ["C-008", "2026-11-30", "Unknown caller", "Wrong number", "No action", "0:15", "nothing related to construction"],
];

const build = (raw: Row): CallRecord[] => raw.map(([id, date, caller, summary, outcome, duration, topic]) => ({
  id,
  date,
  caller,
  summary,
  outcome,
  duration,
  transcript: t(
    ["AI", AI_GREETING],
    ["Caller", `I'm calling as a ${caller.toLowerCase()} about ${topic}.`],
    ["AI", `Thanks. Noted: ${summary.toLowerCase()}. ${outcome} (simulated).`],
  ),
}));

const raw002: Row = [
  ["C-201", "2026-11-24", "Brownstone owner", "Parlor-floor kitchen relocation", "Lead L-201 created", "2:40", "a parlor-floor kitchen relocation in Park Slope"],
  ["C-202", "2026-11-25", "Landlord", "Garden-level conversion inquiry", "Lead L-202 created", "2:18", "a two-unit garden-level conversion in Carroll Gardens"],
  ["C-203", "2026-11-26", "Landmarks consultant", "Facade permit question", "Routed to project manager", "1:05", "a facade permit question"],
  ["C-204", "2026-11-30", "Architect", "Rear extension inquiry", "Lead L-203 created", "2:02", "a rear extension and roof deck in Windsor Terrace"],
  ["C-205", "2026-11-30", "Tile supplier", "Delivery window change", "Follow-up drafted", "0:52", "a tile delivery window"],
];

const raw003: Row = [
  ["C-301", "2026-11-23", "Dealer principal", "EV showroom wing inquiry", "Lead L-301 created", "3:05", "a 6,000 sq. ft. EV showroom wing in Long Island City"],
  ["C-302", "2026-11-23", "Facilities lead", "Service-bay flooring inquiry", "Lead L-302 created", "2:11", "service-bay epoxy flooring in Sunnyside"],
  ["C-303", "2026-11-24", "Flooring vendor", "Install crew confirmation", "Routed to superintendent", "0:44", "an install crew confirmation"],
  ["C-304", "2026-11-25", "Brand manager", "Lobby signage refresh", "Lead L-303 created", "1:58", "a lobby signage and lighting refresh in Astoria"],
  ["C-305", "2026-11-25", "Inspector", "Final walkthrough scheduling", "Follow-up drafted", "0:37", "a final walkthrough date"],
  ["C-306", "2026-11-26", "Fleet buyer", "Delivery-bay canopy inquiry", "Lead L-304 created", "1:41", "a delivery-bay canopy in Queens"],
  ["C-307", "2026-11-27", "Sales rep", "Cold call", "No action", "0:12", "an unrelated software product"],
  ["C-308", "2026-11-30", "Property manager", "Parking-level restriping", "Lead L-305 created", "2:26", "parking-level restriping and lighting in Long Island City"],
  ["C-309", "2026-11-30", "Electrician", "Panel inspection reschedule", "Follow-up drafted", "0:58", "an electrical panel inspection"],
  ["C-310", "2026-11-30", "Unknown caller", "Wrong number", "No action", "0:09", "nothing related to construction"],
];

export const calls: CallRecord[] = build(raw001);

export const callsByProject: Record<ProjectId, CallRecord[]> = {
  "AT-001": calls,
  "AT-002": build(raw002),
  "AT-003": build(raw003),
};
/** New call ids continue from this offset per project (AT-001 keeps C-009...). */
export const callBase: Record<ProjectId, number> = { "AT-001": 0, "AT-002": 200, "AT-003": 300 };
