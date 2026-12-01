import type { Slot } from "@/data/types";

export function SlotCalendar({ slots, booked, status, onPick }: { slots: Slot[]; booked: string[]; status: string; onPick: (s: Slot) => void }) {
  const days = Array.from(new Set(slots.map((s) => s.date)));
  return (
    <div>
      <p className="mb-2 text-xs text-muted">Week of Dec 7–11, 2026 · mock calendar, no real calendar writes</p>
      <div className="grid gap-2 sm:grid-cols-5">
        {days.map((d) => {
          const list = slots.filter((s) => s.date === d);
          return (
            <section key={d} aria-label={list[0].label.split(" · ")[0]} className="rounded-lg border border-border bg-card p-2">
              <h3 className="mb-1 text-xs font-bold text-ink">{list[0].label.split(" · ")[0]}</h3>
              <ul className="flex flex-col gap-1">
                {list.map((s) => {
                  const isBooked = booked.includes(s.id);
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        data-testid={`slot-${s.id}`}
                        disabled={s.busy || isBooked}
                        onClick={() => onPick(s)}
                        className={`w-full rounded border px-2 py-1 text-left text-xs font-medium ${isBooked ? "border-teal-700 bg-teal-700 text-white" : s.busy ? "border-slate-300 bg-slate-100 text-slate-600" : "border-teal-700 bg-card text-teal-800 hover:bg-surface"}`}
                      >
                        {s.time}
                        <span className="block font-semibold">{isBooked ? "Booked (mock)" : s.busy ? "Busy" : "Free"}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <p data-testid="booking-status" role="status" aria-live="polite" className="mt-2 text-sm font-medium text-ink">{status}</p>
    </div>
  );
}
