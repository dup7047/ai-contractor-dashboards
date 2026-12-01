"use client";

import { useState } from "react";
import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
import { ganttTasks } from "@/data/schedule";
import type { GanttTask, ProjectId } from "@/data/types";
import { addDays, DEMO_TODAY, daysBetween, formatDate } from "@/lib/demoDate";
import { ScheduleList } from "./ScheduleList";

const RANGE_START = "2026-11-30";
const WEEKS = 13;
const TOTAL = WEEKS * 7;

export function effectiveDates(t: GanttTask) {
  const d = t.delayedDays ?? 0;
  return { start: addDays(t.start, d), end: addDays(t.end, d) };
}

function pos(iso: string) {
  return (daysBetween(RANGE_START, iso) / TOTAL) * 100;
}

export function Gantt({ projectId }: { projectId: ProjectId }) {
  const [list, setList] = useState(false);
  const tasks = ganttTasks[projectId];
  const weeks = Array.from({ length: WEEKS }, (_, i) => addDays(RANGE_START, i * 7));
  const dep = tasks.find((t) => t.dependsOn);
  const depOn = dep ? tasks.find((t) => t.id === dep.dependsOn) : null;
  const today = pos(DEMO_TODAY);
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">Weeks from Nov 30, 2026 to Feb 28, 2027. Today marker: {formatDate(DEMO_TODAY)}.</p>
        <SecondaryButton data-testid="gantt-list-toggle" aria-pressed={list} onClick={() => setList((v) => !v)}>
          {list ? "Chart view" : "List view"}
        </SecondaryButton>
      </div>
      {dep && depOn && (
        <p className="mb-2 rounded-lg border border-amber-700 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800">
          {dep.name} depends on {depOn.name}
          {depOn.delayedDays ? ` (delayed ${depOn.delayedDays} days)` : ""}
        </p>
      )}
      {list ? (
        <ScheduleList tasks={tasks} />
      ) : (
        <ScrollRegion label="Schedule chart (scrollable)">
          <div data-testid="gantt" className="min-w-[760px] text-xs">
            <div className="flex">
              <div className="w-36 shrink-0" />
              <div className="relative grid flex-1" style={{ gridTemplateColumns: `repeat(${WEEKS}, 1fr)` }}>
                {weeks.map((w) => (
                  <div key={w} className="border-l border-border px-1 py-1 text-muted">
                    {formatDate(w, "monthDay")}
                  </div>
                ))}
              </div>
            </div>
            {tasks.map((t) => {
              const { start, end } = effectiveDates(t);
              const left = Math.max(0, pos(start));
              const right = Math.min(100, pos(addDays(end, 1)));
              const width = Math.max(right - left, 1.5);
              const delayed = !!t.delayedDays;
              const before = pos(addDays(end, 1)) <= 0;
              return (
                <div key={t.id} className="flex items-center border-t border-border">
                  <div className="w-36 shrink-0 py-2 pr-2 font-medium text-ink">
                    {t.name}
                    {t.dependsOn && <span className="block text-[11px] font-semibold text-amber-800">Depends on {tasks.find((x) => x.id === t.dependsOn)?.name}</span>}
                  </div>
                  <div className="relative h-7 flex-1">
                    <div className="absolute inset-y-0 w-px bg-red-700" style={{ left: `${today}%` }} aria-hidden="true" />
                    <div
                      data-testid={`gantt-bar-${t.id}`}
                      role="img"
                      aria-label={`${t.name}: ${formatDate(start)} to ${formatDate(end)}${delayed ? `, delayed ${t.delayedDays} days` : ""}${before ? ", complete" : ""}`}
                      className={`absolute top-1 flex h-5 items-center overflow-hidden whitespace-nowrap rounded px-1 text-[11px] font-semibold text-white ${delayed ? "bg-amber-700" : "bg-teal-700"}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    >
                      {delayed ? `+${t.delayedDays}d` : before ? "" : ""}
                    </div>
                  </div>
                </div>
              );
            })}
            <p className="mt-1 flex items-center gap-2 text-muted">
              <span aria-hidden="true" className="inline-block h-3 w-px bg-red-700" /> Today · <StatusPill tone="warn">Amber = delayed</StatusPill>
            </p>
          </div>
        </ScrollRegion>
      )}
    </div>
  );
}
