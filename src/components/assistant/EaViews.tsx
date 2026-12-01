"use client";

import { useState } from "react";
import type { Lead, FollowUp } from "@/data/types";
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

export function DashboardView({ leads, calls, followUps }: { leads: Lead[]; calls: Call[]; followUps: FollowUp[] }) {
  const pending = followUps.filter((f) => f.status !== "approved").length;
  const items = [
    ["Leads captured", leads.length],
    ["Calls handled", calls.length],
    ["Follow-ups awaiting", pending],
  ] as const;
  return (
    <Shell id="dashboard" title="Dashboard">
      <ul className="grid gap-3 sm:grid-cols-3">
        {items.map(([l, v]) => (
          <li key={l} className="rounded-xl bg-violet-50 px-4 py-3"><div className="text-2xl font-bold tabular-nums text-slate-900">{v}</div><div className="text-xs font-medium text-slate-700">{l}</div></li>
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

export function AnalyticsView({ calls, leads }: { calls: Call[]; leads: Lead[] }) {
  const rows = [
    ["Calls answered", calls.length],
    ["Leads created", leads.length],
    ["Consultations booked", leads.filter((l) => l.nextStep.startsWith("Consultation booked")).length],
  ] as const;
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <Shell id="analytics" title="Analytics (sample data)">
      <ul className="flex flex-col gap-3">
        {rows.map(([l, v]) => (
          <li key={l} className="text-sm text-slate-800">
            <div className="flex justify-between"><span>{l}</span><span className="tabular-nums font-semibold">{v}</span></div>
            <div className="mt-1 h-2 rounded-full bg-violet-100"><div className="h-2 rounded-full bg-violet-700" style={{ width: `${(v / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

const SETTINGS = [
  ["greeting", "After-hours greeting", true],
  ["draft", "Auto-draft follow-ups", true],
  ["voicemail", "Voicemail transcription", false],
  ["sms", "Text-back missed calls", false],
] as const;

export function SettingsView() {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(SETTINGS.map(([k, , d]) => [k, d])));
  return (
    <Shell id="settings" title="Settings (demo only)">
      <ul className="flex flex-col gap-2">
        {SETTINGS.map(([k, label]) => (
          <li key={k} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900">
            <span>{label}</span>
            <button type="button" data-testid={`ea-setting-${k}`} aria-pressed={on[k]} onClick={() => setOn({ ...on, [k]: !on[k] })} className={`min-w-14 rounded-full px-3 py-1 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 ${on[k] ? "bg-violet-700 text-white" : "bg-slate-200 text-slate-800"}`}>{on[k] ? "On" : "Off"}</button>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
