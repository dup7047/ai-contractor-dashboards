"use client";

import { useState } from "react";
import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { ganttTasks } from "@/data/schedule";
import type { GanttTask, ProjectId } from "@/data/types";
import { addDays, DEMO_TODAY, daysBetween, formatDate } from "@/lib/demoDate";
import { ChevronDownIcon, GanttIcon, ListIcon } from "./icons";
import { ScheduleList } from "./ScheduleList";

const RANGE_START = "2026-11-30";
const BASE_WEEKS = 13;
const NAME_W = 232;
const WEEK_W = 62;

export const GROUPS = [
  { key: "core", label: "Core & shell", ids: ["demo", "hvac"] },
  { key: "f2", label: "Floor 2", ids: ["electrical", "plumbing", "drywall"] },
  { key: "f3", label: "Floor 3", ids: ["finishing", "flooring", "punch"] },
];
export function groupOf(t: GanttTask) {
  return t.group ?? GROUPS.find((g) => g.ids.includes(t.id))?.label ?? "Core & shell";
}

export function effectiveDates(t: GanttTask) {
  const d = t.delayedDays ?? 0;
  return { start: addDays(t.start, d), end: addDays(t.end, d) };
}

function months(WEEKS: number) {
  const out: { label: string; weeks: number }[] = [];
  for (let i = 0; i < WEEKS; i++) {
    const d = addDays(RANGE_START, i * 7 + 3);
    const label = formatDate(d, "monthDay").split(" ")[0] + " " + d.slice(0, 4);
    const last = out[out.length - 1];
    if (last && last.label === label) last.weeks++;
    else out.push({ label, weeks: 1 });
  }
  return out;
}

export function Gantt({ projectId, selectedId, onSelect, tasks: tasksProp }: { projectId: ProjectId; selectedId: string; onSelect: (id: string) => void; tasks?: GanttTask[] }) {
  const [list, setList] = useState(false);
  const [closed, setClosed] = useState<string[]>([]);
  const [tip, setTip] = useState<string | null>(null);
  const tasks = tasksProp ?? ganttTasks[projectId];
  const lastEnd = tasks.reduce((m, t) => { const e = effectiveDates(t).end; return e > m ? e : m; }, RANGE_START);
  const WEEKS = Math.max(BASE_WEEKS, Math.ceil((daysBetween(RANGE_START, lastEnd) + 1) / 7));
  const pos = (iso: string) => (daysBetween(RANGE_START, iso) / (WEEKS * 7)) * 100;
  const rangeEnd = addDays(RANGE_START, WEEKS * 7 - 1);
  const weeks = Array.from({ length: WEEKS }, (_, i) => addDays(RANGE_START, i * 7));
  const dep = tasks.find((t) => t.dependsOn);
  const depOn = dep ? tasks.find((t) => t.id === dep.dependsOn) : null;
  const depBlocked = !!depOn?.delayedDays;
  const today = pos(DEMO_TODAY);
  let n = 0;
  const labels = Array.from(new Set(tasks.map(groupOf)));
  const groups = labels.map((label) => ({ key: label, label, tasks: tasks.filter((t) => groupOf(t) === label) }));
  const trackW = WEEKS * WEEK_W;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-3">
        <p className="text-xs text-muted">Weeks from {formatDate(RANGE_START, "long")} to {formatDate(rangeEnd, "long")}. Today marker: {formatDate(DEMO_TODAY)}.</p>
        <button
          type="button"
          data-testid="gantt-list-toggle"
          aria-pressed={list}
          onClick={() => setList((v) => !v)}
          className="pm-focus inline-flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          {list ? <GanttIcon /> : <ListIcon />}
          {list ? "Chart view" : "List view"}
        </button>
      </div>
      {dep && depOn && (
        <p className="mx-4 mb-3 rounded-lg border border-amber-700/40 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800">
          {dep.name} depends on {depOn.name}
          {depBlocked ? ` (delayed ${depOn.delayedDays} days)` : " (no longer blocking)"}
        </p>
      )}
      {list ? (
        <ScheduleList tasks={tasks} />
      ) : (
        <ScrollRegion label="Schedule chart (scrollable)" className="border-y border-[#e5e7eb]">
          <div data-testid="gantt" className="relative text-xs" style={{ width: NAME_W + trackW, minWidth: "100%" }}>
            {/* month + week headers */}
            <div className="flex border-b border-[#e5e7eb] bg-slate-50/80">
              <div className="flex shrink-0 items-end border-r border-[#e5e7eb] px-3 pb-1.5 font-semibold text-slate-600" style={{ width: NAME_W }}>
                <span className="w-7">#</span>Task
              </div>
              <div className="relative" style={{ width: trackW }}>
                <span className="absolute top-full z-[3] rounded-br rounded-bl bg-orange-800 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none text-white" style={{ left: `${today}%` }}>Today</span>
                <div className="flex">
                  {months(WEEKS).map((m) => (
                    <div key={m.label} className="border-l border-[#e5e7eb] px-2 py-1 font-semibold text-slate-700" style={{ width: m.weeks * WEEK_W }}>
                      {m.label}
                    </div>
                  ))}
                </div>
                <div className="flex">
                  {weeks.map((w) => (
                    <div key={w} className="border-l border-[#e5e7eb] px-1.5 pb-1.5 pt-0.5 tabular-nums text-slate-600" style={{ width: WEEK_W }}>
                      {formatDate(w, "monthDay")}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {groups.map((g) => {
              const open = !closed.includes(g.key);
              return (
                <div key={g.key}>
                  <div className="flex border-b border-[#e5e7eb] bg-slate-50">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setClosed((c) => (open ? [...c, g.key] : c.filter((x) => x !== g.key)))}
                      className="pm-focus sticky left-0 z-10 flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 text-left text-[11px] font-bold uppercase tracking-wide text-slate-700"
                      style={{ width: NAME_W }}
                    >
                      <ChevronDownIcon width={14} height={14} className={`transition-transform ${open ? "" : "-rotate-90"}`} />
                      {g.label}
                      <span className="ml-auto rounded-full bg-slate-200 px-1.5 text-[10px] font-semibold text-slate-700">{g.tasks.length}</span>
                    </button>
                    <div className="flex-1" />
                  </div>
                  {open &&
                    g.tasks.map((t) => {
                      n += 1;
                      const num = n;
                      const { start, end } = effectiveDates(t);
                      const delayed = !!t.delayedDays;
                      const before = pos(addDays(end, 1)) <= 0;
                      const bar = (s: string, e: string) => {
                        const left = Math.max(0, pos(s));
                        const right = Math.min(100, pos(addDays(e, 1)));
                        return { left, width: Math.max(right - left, 1.5) };
                      };
                      const act = bar(start, end);
                      const plan = bar(t.start, t.end);
                      const sel = selectedId === t.id;
                      const flip = num > 5;
                      return (
                        <div key={t.id} className={`flex border-b border-[#eef0f3] transition-colors hover:bg-teal-50/40 ${sel ? "bg-teal-50/70" : ""}`}>
                          <button
                            type="button"
                            onClick={() => onSelect(t.id)}
                            aria-pressed={sel}
                            className="pm-focus sticky left-0 z-10 flex shrink-0 items-center border-r border-[#e5e7eb] bg-inherit px-3 py-2 text-left"
                            style={{ width: NAME_W, background: sel ? "#f0fdfa" : "#fff" }}
                          >
                            <span className="w-7 tabular-nums text-slate-500">{num}</span>
                            <span className="min-w-0">
                              <span className="block truncate font-medium text-slate-900">{t.name}</span>
                              {t.dependsOn && <span className="block truncate text-[11px] font-semibold text-amber-800">Depends on {tasks.find((x) => x.id === t.dependsOn)?.name}</span>}
                            </span>
                          </button>
                          <div className="relative h-11" style={{ width: trackW }}>
                            <div className="absolute inset-0 opacity-60" style={{ backgroundImage: `repeating-linear-gradient(90deg, transparent 0 ${WEEK_W - 1}px, #eef0f3 ${WEEK_W - 1}px ${WEEK_W}px)` }} aria-hidden="true" />
                            <div className="absolute inset-y-0 z-[1] w-px bg-orange-500" style={{ left: `${today}%` }} aria-hidden="true" />
                            <div className="absolute top-[9px] h-2 rounded-sm bg-teal-700/25" style={{ left: `${plan.left}%`, width: `${plan.width}%` }} aria-hidden="true" />
                            <div
                              data-testid={`gantt-bar-${t.id}`}
                              role="img"
                              tabIndex={0}
                              aria-label={`${t.name}: ${formatDate(start)} to ${formatDate(end)}${delayed ? `, delayed ${t.delayedDays} days` : ""}${before ? ", complete" : ""}`}
                              onMouseEnter={() => setTip(t.id)}
                              onMouseLeave={() => setTip((x) => (x === t.id ? null : x))}
                              onFocus={() => setTip(t.id)}
                              onBlur={() => setTip((x) => (x === t.id ? null : x))}
                              onClick={() => onSelect(t.id)}
                              className={`pm-focus absolute top-[21px] z-[2] flex h-3 cursor-pointer items-center justify-end overflow-hidden whitespace-nowrap rounded-sm pr-1 text-[9px] font-bold leading-none text-white shadow-sm transition hover:brightness-110 ${delayed ? "bg-amber-700" : "bg-teal-800"}`}
                              style={{ left: `${act.left}%`, width: `${act.width}%` }}
                            >
                              {delayed ? `+${t.delayedDays}d` : ""}
                            </div>
                            {tip === t.id && (
                              <div
                                role="tooltip"
                                className={`pm-tip pointer-events-none absolute z-20 w-60 rounded-xl border border-[#e5e7eb] bg-white p-2.5 text-[11px] shadow-[0_10px_30px_-8px_rgba(15,23,42,.25),0_2px_6px_rgba(15,23,42,.08)] ${flip ? "bottom-[40px]" : "top-[40px]"}`}
                                style={{ left: `min(${act.left}%, calc(100% - 240px))` }}
                              >
                                <p className="mb-1.5 font-semibold text-slate-900">{t.name}</p>
                                <p className="flex items-center gap-1.5"><span className="rounded bg-teal-100 px-1.5 py-0.5 font-semibold text-teal-900">Target</span><span className="tabular-nums text-slate-700">{formatDate(t.start, "monthDay")} – {formatDate(t.end, "monthDay")}</span></p>
                                <p className="mt-1 flex items-center gap-1.5"><span className={`rounded px-1.5 py-0.5 font-semibold text-white ${delayed ? "bg-amber-700" : "bg-teal-800"}`}>Actual</span><span className="tabular-nums text-slate-700">{formatDate(start, "monthDay")} – {formatDate(end, "monthDay")}</span></p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              );
            })}
            <div className="h-16" aria-hidden="true" />
          </div>
        </ScrollRegion>
      )}
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 pt-3 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-2 w-5 rounded-sm bg-teal-700/25" /> Planned</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-2 w-5 rounded-sm bg-teal-800" /> Actual</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-2 w-5 rounded-sm bg-amber-700" /> Amber = delayed</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3 w-0.5 bg-orange-500" /> Today</span>
      </p>
    </div>
  );
}
