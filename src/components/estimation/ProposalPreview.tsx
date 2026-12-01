"use client";

import { ApprovalBar } from "@/components/ui/ApprovalBar";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { formatCurrency } from "@/lib/format";
import type { Proposal } from "@/lib/proposal";

export function ProposalPreview({
  proposal,
  projectId,
  approved,
  onDownload,
  onApprove,
}: {
  proposal: Proposal;
  projectId: string;
  approved: boolean;
  onDownload: () => void;
  onApprove: () => void;
}) {
  return (
    <section aria-label="Proposal preview" className="rounded-2xl border border-[#e5e7eb] bg-card p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_4px_14px_rgba(16,24,40,0.06)]">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-bold text-teal-700">Proposal preview</h2>
        <SimulatedBadge />
      </div>
      <article data-testid="proposal-preview" className="rounded-lg border border-border bg-surface p-4 text-sm">
        <h3 className="text-lg font-bold text-ink">{proposal.title}</h3>
        {proposal.cover.map((c) => (
          <p key={c}>{c}</p>
        ))}
        <h4 className="mt-3 font-semibold text-ink">Scope summary</h4>
        <p>{proposal.scope}</p>
        <h4 className="mt-3 font-semibold text-ink">Cost summary</h4>
        <ul>
          {proposal.costRows.map((r) => (
            <li key={r.label} className="flex justify-between border-b border-border py-1 tabular-nums">
              <span>{r.label}</span>
              <span>{formatCurrency(r.amount)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-base font-bold">Bid price: {formatCurrency(proposal.bid)}</p>
        <h4 className="mt-3 font-semibold text-ink">Exclusions and assumptions</h4>
        <ul className="list-disc pl-5">
          {proposal.exclusions.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
        {proposal.supplier && <p className="mt-2">{proposal.supplier}</p>}
        <p className="mt-2 text-xs text-muted">Illustrative rates, not a quote. Fictional sample data.</p>
        <p className="mt-2 font-bold text-amber-800">{proposal.status}</p>
      </article>
      <div className="mt-3">
        <SecondaryButton data-testid="proposal-download" onClick={onDownload}>
          Download draft (.txt)
        </SecondaryButton>
      </div>
      <ApprovalBar
        idPrefix="proposal"
        approveLabel="Approve for submission (demo, not sent)"
        onApprove={onApprove}
        decided={approved}
        status={approved ? `Approved for ${projectId} (demo, not sent)` : "DRAFT: requires approval (demo, not sent)"}
      />
    </section>
  );
}
