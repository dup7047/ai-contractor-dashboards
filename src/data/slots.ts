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

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Slot for a base id ("S5") or a shifted-week id ("S5-w1", "S5-w-1"); shifted slots are open unless in the past. */
export function slotById(pid: ProjectId, id: string, today = "2026-12-01"): Slot | undefined {
  const m = id.match(/^(S\d+)(?:-w(-?\d+))?$/);
  if (!m) return undefined;
  const base = slotsByProject[pid].find((s) => s.id === m[1]);
  if (!base) return undefined;
  const w = Number(m[2] ?? 0);
  if (!w) return base;
  const date = new Date(new Date(`${base.date}T12:00:00Z`).getTime() + w * 7 * 86400000);
  const iso = date.toISOString().slice(0, 10);
  return { ...base, id, date: iso, busy: iso <= today, label: `${DOW[date.getUTCDay()]}, ${MON[date.getUTCMonth()]} ${date.getUTCDate()} · ${base.time}` };
}
