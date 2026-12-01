import type { ProjectId, Slot } from "./types";

const days: [string, string][] = [["2026-12-07", "Mon, Dec 7"], ["2026-12-08", "Tue, Dec 8"], ["2026-12-09", "Wed, Dec 9"], ["2026-12-10", "Thu, Dec 10"], ["2026-12-11", "Fri, Dec 11"]];

function build(times: string[], busy: string[]): Slot[] {
  const b = new Set(busy);
  return days.flatMap(([date, label], d) =>
    times.map((time, t) => ({
      id: `S${d * 3 + t + 1}`,
      date,
      time,
      label: `${label} · ${time}`,
      busy: b.has(`${date} ${time}`),
    })),
  );
}

const at001 = build(["10:00 AM", "1:00 PM", "3:30 PM"], ["2026-12-07 1:00 PM", "2026-12-09 10:00 AM", "2026-12-10 3:30 PM", "2026-12-11 1:00 PM"]);
const at002 = build(["9:00 AM", "11:30 AM", "2:00 PM"], ["2026-12-07 9:00 AM", "2026-12-08 2:00 PM", "2026-12-09 11:30 AM", "2026-12-10 9:00 AM", "2026-12-11 2:00 PM"]);
const at003 = build(["8:30 AM", "12:00 PM", "4:00 PM"], ["2026-12-07 4:00 PM", "2026-12-08 8:30 AM", "2026-12-10 12:00 PM", "2026-12-11 8:30 AM"]);

export const slots: Slot[] = at001;
export const slotsByProject: Record<ProjectId, Slot[]> = { "AT-001": at001, "AT-002": at002, "AT-003": at003 };
/** Slot ids already booked in the seed data (match the seeded leads' next steps). */
export const bookingSeeds: Record<ProjectId, string[]> = { "AT-001": [], "AT-002": ["S5"], "AT-003": ["S1", "S8"] };
