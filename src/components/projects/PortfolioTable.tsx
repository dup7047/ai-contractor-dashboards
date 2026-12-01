"use client";

import { StatusPill } from "@/components/ui/StatusPill";
import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { projects } from "@/data/projects";
import { formatDate } from "@/lib/demoDate";
import { select } from "@/lib/demoStore";
import { useDemo } from "@/state/DemoStateProvider";

export function PortfolioTable({ activeId }: { activeId: string }) {
  const { state } = useDemo();
  return (
    <ScrollRegion label="Portfolio table">
      <table data-testid="portfolio-table" className="pm-table w-full min-w-[640px] text-left text-sm">
        <caption className="sr-only">Active jobs portfolio</caption>
        <thead>
          <tr className="border-b border-[#e5e7eb] bg-slate-50 pm-th">
            <th scope="col" className="px-3 py-2">Name</th>
            <th scope="col" className="px-3 py-2">Phase</th>
            <th scope="col" className="px-3 py-2 text-right">% complete</th>
            <th scope="col" className="px-3 py-2">Next deadline</th>
            <th scope="col" className="px-3 py-2">Risk</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id} data-testid={`portfolio-row-${p.id}`} className={`border-b border-[#eef0f3] ${p.id === activeId ? "bg-teal-50" : ""}`}>
              <th scope="row" className="px-3 py-2 font-medium text-ink">
                {p.id} · {p.name}
                {p.id === activeId && <span className="ml-1 text-xs text-muted">(active)</span>}
              </th>
              <td data-testid={`portfolio-phase-${p.id}`} className="px-3 py-2">{select.projectPhase(state, p.id)}</td>
              <td data-testid={`portfolio-pct-${p.id}`} className="px-3 py-2 text-right tabular-nums">{select.overallProgress(state, p.id)}%</td>
              <td className="px-3 py-2">{p.nextDeadlineLabel} · {formatDate(p.nextDeadline, "monthDay")}</td>
              <td className="px-3 py-2">
                <StatusPill tone={p.risk === "High" ? "danger" : p.risk === "Medium" ? "warn" : "neutral"}>{p.risk}</StatusPill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
