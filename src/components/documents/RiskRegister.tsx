"use client";

import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { StatusPill } from "@/components/ui/StatusPill";
import { useDemoStore } from "@/lib/demoStore";
import { SEVERITY_LABEL, type RiskRow } from "@/lib/contract";

export function RiskRegister({ rows }: { rows: RiskRow[] }) {
  const store = useDemoStore();
  const { select } = store;
  return (
    <ScrollRegion label="Risk register (scrollable)">
      <table data-testid="risk-register" className="w-full min-w-[820px] text-left text-sm">
        <caption className="sr-only">Risk register</caption>
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            <th scope="col" className="px-3 py-2">Risk</th>
            <th scope="col" className="px-3 py-2">Severity</th>
            <th scope="col" className="px-3 py-2">Exposure</th>
            <th scope="col" className="px-3 py-2">Clause</th>
            <th scope="col" className="px-3 py-2">Owner action</th>
            <th scope="col" className="px-3 py-2">Status</th>
            <th scope="col" className="px-3 py-2">Decision</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-border align-top">
              <th scope="row" className="px-3 py-2 font-medium text-ink">{r.risk}</th>
              <td className="px-3 py-2"><StatusPill tone={r.severity === "high" ? "danger" : r.severity === "deadline" ? "warn" : "info"}>{SEVERITY_LABEL[r.severity]}</StatusPill></td>
              <td className="px-3 py-2">{r.exposure}</td>
              <td className="px-3 py-2">{r.clause}</td>
              <td className="px-3 py-2">{r.ownerAction}</td>
              {(() => {
                const st = select.riskStatus(store.state, r.id);
                const btn = "rounded-md border border-border px-2 py-1 text-xs font-semibold text-ink hover:bg-slate-100 aria-pressed:border-teal-700 aria-pressed:bg-teal-50 aria-pressed:text-teal-800";
                return (
                  <>
                    <td className="px-3 py-2"><span data-testid={`risk-status-${r.id}`} data-status={st} className="text-xs font-bold capitalize">{st}</span></td>
                    <td className="px-3 py-2">
                      <div className="flex gap-1.5">
                        <button type="button" data-testid={`risk-accept-${r.id}`} aria-pressed={st === "accepted"} aria-label={`Accept risk: ${r.risk}`} className={btn} onClick={() => store.acceptRisk(r.id)}>Accept</button>
                        <button type="button" data-testid={`risk-flag-${r.id}`} aria-pressed={st === "flagged"} aria-label={`Flag risk: ${r.risk}`} className={btn} onClick={() => store.flagRisk(r.id)}>Flag</button>
                      </div>
                    </td>
                  </>
                );
              })()}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
