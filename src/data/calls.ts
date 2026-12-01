import type { CallRecord, CallTurn } from "./types";

function t(...lines: [("AI" | "Caller"), string][]): CallTurn[] {
  return lines.map(([speaker, text], i) => ({ speaker, text, offset: `00:${String(i * 12).padStart(2, "0")}` }));
}

const AI_GREETING = "Thanks for calling Atlas Construction. Who am I speaking with, and what's your role?";

const raw: [string, string, string, string, string, string, string][] = [
  ["C-001", "2026-11-24", "Restaurant owner", "Hoboken build-out inquiry", "Lead L-101 created", "2:10", "2,400 sq. ft. restaurant build-out in Hoboken"],
  ["C-002", "2026-11-24", "Homeowner", "Kitchen and bath renovation", "Lead L-102 created", "1:55", "kitchen and bath renovation in Park Slope"],
  ["C-003", "2026-11-25", "Vendor", "Supplier invoice question", "Routed to accounting", "0:48", "a question about an invoice"],
  ["C-004", "2026-11-25", "Clinic administrator", "Clinic fit-out inquiry", "Lead L-103 created", "2:32", "3,800 sq. ft. clinic in Astoria"],
  ["C-005", "2026-11-27", "Job applicant", "Carpentry position question", "Referred to HR", "0:40", "an open carpentry position"],
  ["C-006", "2026-11-30", "Commercial property manager", "Office renovation inquiry", "Lead L-104 created", "2:21", "5,000 sq. ft. office in Manhattan"],
  ["C-007", "2026-11-30", "Architect", "Drawing set request", "Follow-up drafted", "1:12", "a request for the drawing set"],
  ["C-008", "2026-11-30", "Unknown caller", "Wrong number", "No action", "0:15", "nothing related to construction"],
];

export const calls: CallRecord[] = raw.map(([id, date, caller, summary, outcome, duration, topic]) => ({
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
