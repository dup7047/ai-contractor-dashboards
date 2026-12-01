"use client";

import { useState } from "react";
import type { Lead, FollowUp, ProjectId } from "@/data/types";
import type { EaSettingKey } from "@/state/types";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";

type Call = { id: string; caller: string; outcome: string; duration: string };

function Shell({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section data-testid={`ea-view-${id}`} aria-label={title} className="ea-card min-w-0 p-5 lg:col-span-2">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        <SimulatedBadge />
      </div>
      {children}
    </section>
  );
}

export function DashboardView({ projectId, leads, calls, followUps, bookings }: { projectId: ProjectId; leads: Lead[]; calls: Call[]; followUps: FollowUp[]; bookings: string[] }) {
  const pending = followUps.filter((f) => f.status !== "approved").length;
  const items = [
    ["Leads captured", leads.length],
    ["Calls handled", calls.length],
    ["Follow-ups awaiting", pending],
    ["Consultations booked", bookings.length],
    
  ] as const;
  return (
    <Shell id="dashboard" title={`Dashboard · ${projectId}`}>
      <ul className="grid gap-3 sm:grid-cols-3">
        {items.map(([l, v]) => (
          <li key={l} data-testid={`ea-dash-${l.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="rounded-xl bg-violet-50 px-4 py-3"><div className="text-2xl font-bold tabular-nums text-slate-900">{v}</div><div className="text-xs font-medium text-slate-700">{l}</div></li>
        ))}
      </ul>
      <h3 className="mt-4 text-xs font-bold text-slate-700">Recent calls</h3>
      <ul className="mt-1 divide-y divide-slate-200 text-sm text-slate-800">
        {calls.slice(-4).reverse().map((c) => <li key={c.id} className="flex justify-between gap-2 py-1.5"><span>{c.id} · {c.caller}</span><span className="text-slate-600">{c.outcome}</span></li>)}
      </ul>
    </Shell>
  );
}

export function ContactsView({ leads }: { leads: Lead[] }) {
  const [open, setOpen] = useState<string | null>(leads[0]?.id ?? null);
  return (
    <Shell id="contacts" title="Contacts">
      <ul className="flex flex-col gap-2">
        {leads.map((l) => {
          const isOpen = open === l.id;
          return (
            <li key={l.id} className="rounded-xl border border-slate-200 p-3 text-sm">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : l.id)} className="flex w-full items-center justify-between gap-2 text-left font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-violet-700">
                <span>{l.caller}</span><span className="text-xs font-medium text-slate-600">{l.id}</span>
              </button>
              {isOpen && <p className="mt-2 text-slate-700">{l.scope} · {l.location} · {l.contact} · {l.nextStep}</p>}
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

export function AnalyticsView({ projectId, calls, leads, bookings }: { projectId: ProjectId; calls: Call[]; leads: Lead[]; bookings: string[] }) {
  // Same source as the header KPIs and the calendar: the active project's calls, leads and bookings.
  const rows = [
    ["Calls answered", calls.length],
    ["Leads created", leads.length],
    ["Consultations booked", bookings.length],
    ["Consultations requested", leads.filter((l) => l.nextStep.startsWith("Consultation requested")).length],
  ] as const;
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <Shell id="analytics" title={`Analytics (sample data) · ${projectId}`}>
      <ul className="flex flex-col gap-3">
        {rows.map(([l, v]) => (
          <li key={l} data-testid={`ea-analytics-${l.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="text-sm text-slate-800">
            <div className="flex justify-between"><span>{l}</span><span className="tabular-nums font-semibold">{v}</span></div>
            <div className="mt-1 h-2 rounded-full bg-violet-100"><div className="h-2 rounded-full bg-violet-700" style={{ width: `${(v / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

const SETTINGS: readonly [EaSettingKey, string, string][] = [
  ["greeting", "After-hours greeting", "Callers after 6 PM hear the after-hours greeting"],
  ["draft", "Auto-draft follow-ups", "New call leads get a follow-up draft automatically"],
  ["voicemail", "Voicemail transcription", "Voicemails are transcribed into call history"],
  ["sms", "Text-back missed calls", "Missed calls get an automatic text-back"],
];

export function SettingsView({ settings, note, onToggle }: { settings: Record<EaSettingKey, boolean>; note: string | null; onToggle: (k: EaSettingKey, label: string) => void }) {
  const onCount = SETTINGS.filter(([k]) => settings[k]).length;
  return (
    <Shell id="settings" title="Settings (demo only)">
      <ul className="flex flex-col gap-2">
        {SETTINGS.map(([k, label, effect]) => (
          <li key={k} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900">
            <span>{label}<span data-testid={`ea-setting-${k}-state`} className="block text-xs text-slate-600">{settings[k] ? `On: ${effect}` : `Off: ${label.toLowerCase()} is paused`}</span></span>
            <button type="button" data-testid={`ea-setting-${k}`} aria-pressed={settings[k]} onClick={() => onToggle(k, label)} className={`min-w-14 rounded-full px-3 py-1 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 ${settings[k] ? "bg-violet-700 text-white" : "bg-slate-200 text-slate-800"}`}>{settings[k] ? "On" : "Off"}</button>
          </li>
        ))}
      </ul>
      <p data-testid="ea-settings-status" role="status" aria-live="polite" className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800">{note ? `${note} ` : ""}{onCount} of {SETTINGS.length} settings on.</p>
    </Shell>
  );
}
