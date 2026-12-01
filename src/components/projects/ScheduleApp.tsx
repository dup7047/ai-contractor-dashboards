"use client";

import { useEffect, useMemo, useState } from "react";
import { projects } from "@/data/projects";
import { ganttTasks } from "@/data/schedule";
import { formatDate } from "@/lib/demoDate";
import { useDemo } from "@/state/DemoStateProvider";
import { SiteCamera } from "@/components/media/SiteCamera";
import type { ProjectId } from "@/state/types";
import { Gantt, effectiveDates, groupOf } from "./Gantt";
import { BarChartIcon, CalendarIcon, CameraIcon, ExternalIcon, FileTextIcon, SettingsIcon } from "./icons";

const NAV: { id: string; label: string; href: string; Icon: typeof CameraIcon }[] = [
  { id: "site-cameras", label: "Site photos", href: "#site-photos", Icon: CameraIcon },
  { id: "schedule", label: "Schedule", href: "#schedule", Icon: CalendarIcon },
  { id: "daily-report", label: "Daily report", href: "#daily-report", Icon: FileTextIcon },
  { id: "reports", label: "AI alerts", href: "#alerts", Icon: BarChartIcon },
  { id: "settings", label: "Task queue", href: "#task-queue", Icon: SettingsIcon },
];

const TABS = [
  { key: "am", label: "07:00 – 12:00", breaks: ["1. 09:30 – 09:45 (00:15h)", "2. 11:00 – 11:15 (00:15h)"], hours: "4.5 hours" },
  { key: "pm", label: "12:30 – 16:30", breaks: ["1. 14:00 – 14:15 (00:15h)"], hours: "3.75 hours" },
];

export function ScheduleApp() {
  const { state, dispatch } = useDemo();
  const pid = state.activeProjectId;
  const pm = state.projects[pid].pm;
  const delayEdits = pm.delayEdits;
  const tasks = useMemo(
    () => ganttTasks[pid].map((t) => {
      const d = delayEdits?.[t.id];
      return d === undefined ? t : { ...t, delayedDays: d || undefined };
    }),
    [pid, delayEdits],
  );
  const setDelay = (id: string, v: number) =>
    dispatch({ type: "PM_PATCH", projectId: pid, patch: { delayEdits: { ...delayEdits, [id]: Math.max(0, Math.min(60, Math.round(v) || 0)) } } });
  const [sel, setSel] = useState("drywall");
  const [tab, setTab] = useState("am");
  const [navKey, setNavKey] = useState("schedule");
  useEffect(() => {
    const sync = () => { const n = NAV.find((x) => x.href === window.location.hash); if (n) setNavKey(n.id); };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const go = (e: React.MouseEvent, label: string, href: string) => {
    e.preventDefault();
    setNavKey(label);
    const el = document.getElementById(href.slice(1));
    if (window.location.hash !== href) history.pushState(null, "", href);
    el?.scrollIntoView({ block: "start" });
    el?.querySelector<HTMLElement>("h2")?.setAttribute("tabindex", "-1");
    el?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  };
  const task = tasks.find((t) => t.id === sel) ?? tasks[0];
  const { start, end } = effectiveDates(task);
  const proj = projects.find((p) => p.id === pid);
  const cur = TABS.find((t) => t.key === tab)!;

  return (
    <section id="schedule" aria-labelledby="schedule-h" className="pm-rise scroll-mt-4 overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(15,23,42,.04),0_8px_24px_-12px_rgba(15,23,42,.14)]">
      <div className="grid lg:grid-cols-[176px_minmax(0,1fr)_300px]">
        {/* dark-gray inner rail */}
        <nav aria-label="Project manager sections" className="flex flex-col gap-3 bg-[#2b2f36] p-3 text-slate-200 lg:min-h-[520px]">
          <div>
            <label htmlFor="pm-project" className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-300">Project</label>
            <select
              id="pm-project"
              data-testid="pm-project-select"
              value={pid}
              onChange={(e) => dispatch({ type: "SET_ACTIVE_PROJECT", id: e.target.value as ProjectId })}
              className="pm-focus w-full rounded-lg border border-white/15 bg-[#3a3f48] px-2 py-1.5 text-xs font-medium text-white"
            >
              {projects.filter((p) => p.selectable).map((p) => (
                <option key={p.id} value={p.id}>{p.id}</option>
              ))}
            </select>
            <p data-testid="pm-project-name" className="mt-1.5 break-words text-xs font-medium leading-snug text-slate-100">{proj?.name}</p>
          </div>
          <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {NAV.map(({ id, label, href, Icon }) => { const active = navKey === id; return (
              <li key={id} className="shrink-0">
                <a
                  href={href}
                  data-testid={`pm-nav-${id}`}
                  onClick={(e) => go(e, id, href)}
                  aria-current={active ? "page" : undefined}
                  className={`pm-focus flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition ${active ? "bg-[#14181f] text-amber-300" : "text-slate-200 hover:bg-white/10"}`}
                >
                  <Icon />
                  {label}
                </a>
              </li>
            ); })}
          </ul>
        </nav>

        {/* main schedule */}
        <div className="min-w-0 py-4">
          <div className="mb-3 px-4">
            <h2 id="schedule-h" className="text-lg font-bold tracking-tight text-slate-900">Schedule</h2>
            <p className="text-xs text-muted">{pid} · {proj?.name}</p>
          </div>
          <Gantt projectId={pid} tasks={tasks} selectedId={task.id} onSelect={setSel} />
        </div>

        {/* detail panel */}
        <aside aria-label="Task detail" className="border-t border-[#e5e7eb] bg-white p-4 lg:border-l lg:border-t-0">
          <p className="text-[11px] text-slate-600">{proj?.name} › {groupOf(task)} › {task.name}</p>
          <div className="mt-1 flex items-start justify-between gap-2">
            <h3 className="text-base font-bold leading-snug text-slate-900">{task.name}</h3>
            <span className="shrink-0 rounded bg-teal-100 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-teal-900">{formatDate(end, "monthDay")}</span>
          </div>
          <p data-testid="pm-task-dates" className="mt-0.5 text-xs tabular-nums text-muted">{formatDate(start)} – {formatDate(end)}{task.delayedDays ? ` · delayed ${task.delayedDays} days` : ""}</p>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#e5e7eb] bg-slate-50 px-2.5 py-2">
            <label htmlFor="pm-delay-input" className="text-xs font-semibold text-slate-900">Delay (days)</label>
            <span className="inline-flex items-center gap-1">
              <button type="button" data-testid="pm-delay-dec" aria-label="Decrease delay" onClick={() => setDelay(task.id, (task.delayedDays ?? 0) - 1)} className="pm-focus h-7 w-7 rounded-md border border-[#cbd5e1] bg-white text-sm font-bold text-slate-800">−</button>
              <input id="pm-delay-input" data-testid="pm-delay-input" type="number" min={0} max={60} value={task.delayedDays ?? 0} onChange={(e) => setDelay(task.id, Number(e.target.value))} className="pm-focus h-7 w-14 rounded-md border border-[#cbd5e1] bg-white text-center text-xs tabular-nums text-slate-900" />
              <button type="button" data-testid="pm-delay-inc" aria-label="Increase delay" onClick={() => setDelay(task.id, (task.delayedDays ?? 0) + 1)} className="pm-focus h-7 w-7 rounded-md border border-[#cbd5e1] bg-white text-sm font-bold text-slate-800">+</button>
            </span>
          </div>

          <div role="tablist" aria-label="Working period" className="mt-3 grid grid-cols-2 border-b border-[#e5e7eb] text-xs">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                id={`pm-tab-${t.key}`}
                aria-selected={tab === t.key}
                aria-controls="pm-tabpanel"
                onClick={() => setTab(t.key)}
                className={`pm-focus -mb-px border-b-2 px-2 py-2 font-semibold tabular-nums transition ${tab === t.key ? "border-amber-500 text-slate-900" : "border-transparent text-slate-600 hover:text-slate-900"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="pm-tabpanel" aria-labelledby={`pm-tab-${tab}`} className="py-3 text-xs text-slate-700">
            <p className="font-semibold text-slate-900">Breaks</p>
            <ul className="mt-1 space-y-0.5 tabular-nums">{cur.breaks.map((b) => <li key={b}>{b}</li>)}</ul>
            <p className="mt-3 border-t border-[#e5e7eb] pt-2"><span className="font-semibold text-slate-900">Working hours</span> <span className="tabular-nums">{cur.hours}</span></p>
          </div>

          <SiteCamera />

          <a href="#daily-report" className="pm-focus mt-4 flex items-center justify-between border-t border-[#e5e7eb] pt-3 text-xs font-semibold text-slate-900 hover:text-teal-800">
            Daily report <ExternalIcon width={14} height={14} />
          </a>
        </aside>
      </div>
    </section>
  );
}
