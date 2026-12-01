"use client";

import { SecondaryButton, SolidButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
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
    <section data-testid="opp-detail" aria-label="Opportunity detail" className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-bold text-ink">{opp.title}</h2>
        <StatusPill>Fictional sample opportunity, not a real bid</StatusPill>
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="space-y-3 text-sm">
          <p>
            Estimated value: <strong>{formatCurrency(opp.value)}</strong>
          </p>
          <p data-testid="opp-deadline">
            Bid deadline: <strong>{formatDate(opp.deadline, "long")}</strong> ({days} days remaining)
          </p>
          <div data-testid="opp-customer">
            <h3 className="font-semibold text-ink">Customer</h3>
            <p>{opp.customer.org}</p>
            <p>{opp.customer.contact}, {opp.customer.role}</p>
            <p>{opp.customer.email} · {opp.customer.phone}</p>
          </div>
          <div data-testid="opp-recommendation">
            <h3 className="font-semibold text-ink">
              Bid/no-bid recommendation:{" "}
              <StatusPill tone={rec.verdict === "Bid" ? "ok" : rec.verdict === "Review" ? "warn" : "neutral"}>{rec.verdict}</StatusPill>
            </h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {rec.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
        <FitBreakdown opp={opp} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <SolidButton data-testid="opp-approve" onClick={() => onDecide("approved")} disabled={decision === "approved"}>
          Approve bid pursuit
        </SolidButton>
        <SecondaryButton data-testid="opp-reject" onClick={() => onDecide("rejected")} disabled={decision === "rejected"}>
          Reject
        </SecondaryButton>
        <span data-testid="opp-decision-status" role="status" className="text-sm font-medium text-ink">
          {decision === "approved" ? "Approved for pursuit (demo)" : decision === "rejected" ? "Rejected (no-bid)" : "Awaiting decision"}
        </span>
      </div>
    </section>
  );
}
