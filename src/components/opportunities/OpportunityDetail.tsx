"use client";

import { Pill } from "./Pill";
import { dark, valueLabel } from "./crm";
import "./opportunities.module.css";
import type { Opportunity } from "@/data/types";
import { DEMO_TODAY, daysBetween, formatDate } from "@/lib/demoDate";
import { formatCurrency } from "@/lib/format";
import { recommendBid } from "@/lib/opportunities";
import { FitBreakdown } from "./FitBreakdown";

export function OpportunityDetail({
  opp,
  decision,
  onDecide,
}: {
  opp: Opportunity;
  decision?: "approved" | "rejected";
  onDecide: (d: "approved" | "rejected") => void;
}) {
  const rec = recommendBid(opp);
  const days = daysBetween(DEMO_TODAY, opp.deadline);
  return (
    <section data-testid="opp-detail" aria-label="Opportunity detail" className={`${dark.panel} bd-rise p-4 text-slate-200`}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-base font-bold text-white">{opp.title}</h2>
        <Pill tone="info">Fictional sample opportunity, not a real bid</Pill>
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-3 text-[13px]">
          <p>
            Estimated value: <strong className="text-white tabular-nums">{valueLabel(opp.value, formatCurrency)}</strong>
          </p>
          <p data-testid="opp-deadline">
            Bid deadline: <strong className="text-white tabular-nums">{formatDate(opp.deadline, "long")}</strong> ({days} days remaining)
          </p>
          <div data-testid="opp-customer">
            <h3 className="font-semibold text-white">Customer</h3>
            <p>{opp.customer.org}</p>
            <p>{opp.customer.contact}, {opp.customer.role}</p>
            <p>{opp.customer.email} · {opp.customer.phone}</p>
          </div>
          <div data-testid="opp-recommendation">
            <h3 className="font-semibold text-white">
              Bid/no-bid recommendation:{" "}
              {decision === "rejected" ? <Pill tone="danger">Rejected</Pill> : <Pill tone={rec.verdict === "Bid" ? "ok" : rec.verdict === "Review" ? "warn" : "neutral"}>{rec.verdict}</Pill>}
            </h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {rec.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
        <FitBreakdown opp={opp} />
        {opp.id === "OPP-001" && (
          <p data-testid="opp-under-construction" className="text-xs text-amber-200 md:col-span-2">
            Note: this job (AT-001 Midtown) is already under construction; the proposal stage here is historical.
          </p>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
        <button type="button" className={dark.solid} data-testid="opp-approve" onClick={() => onDecide("approved")} disabled={decision === "approved"}>
          Approve bid pursuit
        </button>
        <button type="button" className={dark.ghost} data-testid="opp-reject" onClick={() => onDecide("rejected")} disabled={decision === "rejected"}>
          Reject
        </button>
        <span data-testid="opp-decision-status" role="status" className="text-sm font-medium text-slate-200">
          {decision === "approved" ? "Approved for pursuit (demo)" : decision === "rejected" ? "Rejected (no-bid)" : "Awaiting decision"}
        </span>
      </div>
    </section>
  );
}
