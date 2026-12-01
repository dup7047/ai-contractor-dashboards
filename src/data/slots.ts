import type { Slot } from "./types";

const days: [string, string][] = [["2026-12-07", "Mon, Dec 7"], ["2026-12-08", "Tue, Dec 8"], ["2026-12-09", "Wed, Dec 9"], ["2026-12-10", "Thu, Dec 10"], ["2026-12-11", "Fri, Dec 11"]];
const times = ["10:00 AM", "1:00 PM", "3:30 PM"];
const busy = new Set(["2026-12-07 1:00 PM", "2026-12-09 10:00 AM", "2026-12-10 3:30 PM", "2026-12-11 1:00 PM"]);

export const slots: Slot[] = days.flatMap(([date, label], d) =>
  times.map((time, t) => ({
    id: `S${d * 3 + t + 1}`,
    date,
    time,
    label: `${label} · ${time}`,
    busy: busy.has(`${date} ${time}`),
  })),
);
