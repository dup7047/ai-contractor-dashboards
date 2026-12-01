"use client";

import { useState } from "react";
import type { Opportunity } from "@/data/types";
import { DEMO_TODAY, daysBetween, formatDate } from "@/lib/demoDate";
import { formatCompactCurrency } from "@/lib/format";
import { effectiveStage } from "@/lib/opportunities";
import { Pill } from "./Pill";
import { dark } from "./crm";

type Decisions = Record<string, "approved" | "rejected">;

export function CompaniesView({ rows, onSelect }: { rows: Opportunity[]; onSelect: (id: string) => void }) {
  const orgs = new Map<string, Opportunity[]>();
  rows.forEach((o) => orgs.set(o.customer.org, [...(orgs.get(o.customer.org) ?? []), o]));
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div data-testid="crm-view-companies" className={`${dark.panel} p-3`}>
      <h3 data-testid="crm-view-heading" className="mb-2 px-1 text-sm font-bold text-white">Companies</h3>
      <ul className="flex flex-col gap-2">
        {[...orgs.entries()].map(([org, list]) => {
          const isOpen = open === org;
          return (
            <li key={org} className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-100">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : org)} className="flex w-full flex-wrap items-center justify-between gap-2 text-left font-semibold text-white">
                <span>{org}</span>
                <span className="text-xs font-medium text-slate-300">{list.length} opportunit{list.length === 1 ? "y" : "ies"} · {formatCompactCurrency(list.reduce((a, o) => a + o.value, 0))}</span>
              </button>
              {isOpen && (
                <div className="mt-2 text-xs text-slate-300">
                  <p>{list[0].customer.contact} · {list[0].customer.role} · {list[0].customer.email} · {list[0].customer.phone}</p>
                  <ul className="mt-1 flex flex-col gap-1">
                    {list.map((o) => (
                      <li key={o.id}><button type="button" onClick={() => onSelect(o.id)} className="text-sky-300 underline">{o.title}</button></li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ActivitiesView({ rows, decisions }: { rows: Opportunity[]; decisions: Decisions }) {
  const items = rows.slice(0, 10).map((o, i) => {
    const d = decisions[o.id];
    return { id: o.id, when: i < 3 ? "Today" : `${i} days ago`, text: d ? `Bid ${d} for ${o.title}` : `Fit scored ${o.fitScore}% for ${o.title} (simulated)`, tone: d === "approved" ? "ok" : d === "rejected" ? "danger" : "info" } as const;
  });
  return (
    <div data-testid="crm-view-activities" className={`${dark.panel} p-3`}>
      <h3 data-testid="crm-view-heading" className="mb-2 px-1 text-sm font-bold text-white">Activities</h3>
      <ol className="flex flex-col gap-2">
        {items.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-100"><Pill tone={a.tone}>{a.when}</Pill>{a.text}</li>
        ))}
      </ol>
    </div>
  );
}

export function TasksView({ rows, decisions }: { rows: Opportunity[]; decisions: Decisions }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const tasks = [...rows].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 8);
  return (
    <div data-testid="crm-view-tasks" className={`${dark.panel} p-3`}>
      <h3 data-testid="crm-view-heading" className="mb-2 px-1 text-sm font-bold text-white">Tasks</h3>
      <ul className="flex flex-col gap-2">
        {tasks.map((o) => {
          const d = done[o.id];
          return (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-100">
              <span className={d ? "line-through opacity-70" : ""}>Submit bid: {o.title} · due {formatDate(o.deadline)} ({daysBetween(DEMO_TODAY, o.deadline)} days) · {effectiveStage(o, decisions)}</span>
              <button type="button" aria-pressed={!!d} onClick={() => setDone({ ...done, [o.id]: !d })} className={dark.ghost}>{d ? "Done" : "Mark done"}</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
