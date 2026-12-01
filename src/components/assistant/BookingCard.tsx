"use client";

import { useState } from "react";
import type { Slot } from "@/data/types";
import s from "./assistant.module.css";
import { IconCalendar, IconCheck, IconChevronLeft, IconChevronRight } from "./icons";

const DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export function BookingCard({ slots, booked, status, onPick }: { slots: Slot[]; booked: string[]; status: string; onPick: (s: Slot) => void }) {
  const days = Array.from(new Set(slots.map((x) => x.date)));
  const [sel, setSel] = useState(days[0]);
  const dayNum = (d: string) => Number(d.slice(8));
  const dow = (d: string) => DOW[new Date(`${d}T12:00:00Z`).getUTCDay()];
  const dayLabel = (d: string) => slots.find((x) => x.date === d)!.label.split(" · ")[0];
  return (
    <section data-testid="booking-card" aria-label="Book appointment" className={`${s.card} ${s.card2} min-w-0 p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><IconCalendar size={18} /></span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Book Appointment</h2>
            <p className="text-xs text-slate-600">Select an available time</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <span>December 2026</span>
          <button type="button" disabled aria-label="Previous month (mock calendar)" className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-600 opacity-60"><IconChevronLeft size={13} /></button>
          <button type="button" disabled aria-label="Next month (mock calendar)" className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-600 opacity-60"><IconChevronRight size={13} /></button>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-slate-600">Week of Dec 7–11, 2026 · mock calendar, no real calendar writes</p>

      <div role="group" aria-label="Choose a day" className="mt-3 grid grid-cols-5 gap-1 text-center">
        {days.map((d) => (
          <button key={d} type="button" aria-pressed={sel === d} aria-label={dayLabel(d)} onClick={() => setSel(d)} className="flex flex-col items-center gap-1 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-violet-700">
            <span className="text-[10px] font-semibold tracking-wide text-slate-600">{dow(d)}</span>
            <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors ${sel === d ? "bg-violet-700 text-white shadow-md" : "text-slate-800 hover:bg-violet-100"}`}>{dayNum(d)}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {days.map((d) => (
          <section key={d} aria-label={dayLabel(d)} className={`rounded-xl p-2 transition-colors ${sel === d ? "bg-violet-50 ring-1 ring-violet-200" : ""}`}>
            <h3 className="mb-1.5 text-[11px] font-bold text-slate-700">{dayLabel(d)}</h3>
            <ul className="grid grid-cols-3 gap-2">
              {slots.filter((x) => x.date === d).map((x) => {
                const isBooked = booked.includes(x.id);
                return (
                  <li key={x.id}>
                    <button
                      type="button"
                      data-testid={`slot-${x.id}`}
                      disabled={x.busy || isBooked}
                      onClick={() => { setSel(d); onPick(x); }}
                      className={`${s.slot} relative flex w-full flex-col items-center rounded-lg border px-1 py-2 text-xs font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-violet-700 ${isBooked ? "border-violet-700 bg-gradient-to-br from-violet-700 to-violet-600 text-white shadow-md" : x.busy ? "border-slate-200 bg-slate-100 text-slate-600" : "border-slate-200 bg-white text-slate-800"}`}
                    >
                      {isBooked && <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-violet-700"><IconCheck size={10} /></span>}
                      {x.time}
                      <span className={`text-[10px] font-medium ${isBooked ? "text-white" : "text-slate-600"}`}>{isBooked ? "Booked (mock)" : x.busy ? "Busy" : "Free"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <p data-testid="booking-status" role="status" aria-live="polite" className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800">{status}</p>
    </section>
  );
}
