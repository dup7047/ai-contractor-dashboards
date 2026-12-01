"use client";

import { useState } from "react";
import { projects } from "@/data/projects";
import { ganttTasks } from "@/data/schedule";
import { formatDate } from "@/lib/demoDate";
import { useDemo } from "@/state/DemoStateProvider";
import type { ProjectId } from "@/state/types";
import { Gantt, effectiveDates, groupOf } from "./Gantt";
import { BarChartIcon, CalendarIcon, CameraIcon, ExternalIcon, FileTextIcon, PauseIcon, PlayIcon, SettingsIcon } from "./icons";

const NAV: { label: string; href: string; Icon: typeof CameraIcon }[] = [
  { label: "Site cameras", href: "#site-photos", Icon: CameraIcon },
  { label: "Schedule", href: "#schedule", Icon: CalendarIcon },
  { label: "Daily report", href: "#daily-report", Icon: FileTextIcon },
  { label: "Reports", href: "#alerts", Icon: BarChartIcon },
  { label: "Settings", href: "#task-queue", Icon: SettingsIcon },
];

const TABS = [
  { key: "am", label: "07:00 – 12:00", breaks: ["1. 09:30 – 09:45 (00:15h)", "2. 11:00 – 11:15 (00:15h)"], hours: "4.5 hours" },
  { key: "pm", label: "12:30 – 16:30", breaks: ["1. 14:00 – 14:15 (00:15h)"], hours: "3.75 hours" },
];

function CameraView({ playing, speed }: { playing: boolean; speed: number }) {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="Simulated site camera frame: aerial view of a concrete deck with crew and formwork" className="h-auto w-full">
      <rect width="320" height="180" fill="#1f2a1f" />
      <polygon points="0,0 110,0 70,180 0,180" fill="#2f4a2a" />
      <polygon points="200,0 320,0 320,180 250,180" fill="#3a5a30" />
      <polygon points="70,40 250,24 280,150 40,160" fill="#a8adb3" />
      <polygon points="70,40 250,24 280,150 40,160" fill="none" stroke="#e11d48" strokeWidth="1.5" />
      <g stroke="#6b7280" strokeWidth="2"><path d="M100 38 L88 158" /><path d="M150 34 L140 156" /><path d="M200 30 L196 154" /></g>
      <rect x="120" y="70" width="22" height="14" fill="#f59e0b" /><rect x="190" y="96" width="26" height="12" fill="#f59e0b" />
      <circle cx="168" cy="110" r="4" fill="#0f766e" /><circle cx="96" cy="120" r="4" fill="#0f766e" />
      <text x="8" y="14" fontSize="9" fill="#e5e7eb" fontFamily="monospace">CAM 2 · {playing ? "LIVE REPLAY" : "PAUSED"} · {speed}x</text>
    </svg>
  );
}

export function ScheduleApp() {
  const { state, dispatch } = useDemo();
  const pid = state.activeProjectId;
  const tasks = ganttTasks[pid];
  const [sel, setSel] = useState("drywall");
  const [tab, setTab] = useState("am");
  const [navKey, setNavKey] = useState("Schedule");
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [pos, setPos] = useState(35);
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
                <option key={p.id} value={p.id}>{p.id} · {p.name}</option>
              ))}
            </select>
          </div>
          <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {NAV.map(({ label, href, Icon }) => { const active = navKey === label; return (
              <li key={label} className="shrink-0">
                <a
                  href={href}
                  data-testid={`pm-nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={() => setNavKey(label)}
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
          <Gantt projectId={pid} selectedId={task.id} onSelect={setSel} />
        </div>

        {/* detail panel */}
        <aside aria-label="Task detail" className="border-t border-[#e5e7eb] bg-white p-4 lg:border-l lg:border-t-0">
          <p className="text-[11px] text-slate-600">{proj?.name} › {groupOf(task.id)} › {task.name}</p>
          <div className="mt-1 flex items-start justify-between gap-2">
            <h3 className="text-base font-bold leading-snug text-slate-900">{task.name}</h3>
            <span className="shrink-0 rounded bg-teal-100 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-teal-900">{formatDate(end, "monthDay")}</span>
          </div>
          <p className="mt-0.5 text-xs tabular-nums text-muted">{formatDate(start)} – {formatDate(end)}{task.delayedDays ? ` · delayed ${task.delayedDays} days` : ""}</p>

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

          <figure className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-black shadow-sm">
            <CameraView playing={playing} speed={speed} />
            <div className="flex items-center gap-2 bg-[#14181f] px-2 py-1.5 text-white">
              <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Pause camera replay (simulated)" : "Play camera replay (simulated)"} className="pm-focus rounded p-1 hover:bg-white/15">
                {playing ? <PauseIcon width={14} height={14} /> : <PlayIcon width={14} height={14} />}
              </button>
              <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Camera replay position" className="pm-focus h-1 flex-1 accent-amber-400" />
              <button type="button" onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))} aria-label={`Playback speed ${speed}x, change`} className="pm-focus rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums hover:bg-white/15">{speed}x</button>
            </div>
            <figcaption className="bg-[#14181f] px-3 pb-2 text-[10px] text-slate-300">Placeholder camera frame · simulated, no live feed</figcaption>
          </figure>

          <a href="#daily-report" className="pm-focus mt-4 flex items-center justify-between border-t border-[#e5e7eb] pt-3 text-xs font-semibold text-slate-900 hover:text-teal-800">
            Daily report <ExternalIcon width={14} height={14} />
          </a>
        </aside>
      </div>
    </section>
  );
}
