"use client";

import { ApprovalBar } from "@/components/ui/ApprovalBar";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import type { Opportunity } from "@/data/types";
import { draftOutreach } from "@/lib/opportunities";

export function OutreachDraft({
  opp,
  status,
  onApprove,
  onDiscard,
}: {
  opp: Opportunity;
  status: "draft" | "approved" | "discarded";
  onApprove: () => void;
  onDiscard: () => void;
}) {
  const d = draftOutreach(opp);
  const text = status === "approved" ? "Approved (demo, not sent)" : status === "discarded" ? "Discarded (demo, not sent)" : "Draft only, not sent. Awaiting approval (demo, not sent)";
  return (
    <section aria-label="Outreach draft" className="rounded-xl border border-border bg-card p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-bold text-teal-700">Outreach draft</h3>
        <SimulatedBadge />
        <span className="rounded-full border border-amber-700 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">Draft only, not sent</span>
      </div>
      <div data-testid="outreach-draft" className="rounded-lg border border-border bg-surface p-3 text-sm">
        <p>
          <strong>To:</strong> {d.to}
        </p>
        <p>
          <strong>Subject:</strong> {d.subject}
        </p>
        <pre className="mt-2 whitespace-pre-wrap font-sans">{d.body}</pre>
      </div>
      <ApprovalBar idPrefix="outreach" status={text} approveLabel="Approve draft (not sent)" onApprove={onApprove} onDiscard={onDiscard} decided={status !== "draft"} />
    </section>
  );
}
