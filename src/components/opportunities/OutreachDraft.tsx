"use client";

import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { dark } from "./crm";
import css from "./opportunities.module.css";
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
    <section aria-label="Outreach draft" className={`${dark.panel} ${css.rise} p-4 text-slate-200`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-bold text-white">Outreach draft</h3>
        <SimulatedBadge />
        <span className="rounded-full border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-200">Draft only, not sent</span>
      </div>
      <div data-testid="outreach-draft" className="rounded-xl border border-white/10 bg-[#0c162b] p-3 text-[13px] text-slate-200">
        <p>
          <strong>To:</strong> {d.to}
        </p>
        <p>
          <strong>Subject:</strong> {d.subject}
        </p>
        <pre className="mt-2 whitespace-pre-wrap font-sans">{d.body}</pre>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" data-testid="outreach-approve" className={dark.solid} onClick={onApprove} disabled={status !== "draft"}>
          Approve draft (not sent)
        </button>
        <button type="button" data-testid="outreach-discard" className={dark.ghost} onClick={onDiscard} disabled={status !== "draft"}>
          Discard
        </button>
        <span data-testid="outreach-status" role="status" aria-live="polite" className="text-sm font-medium text-slate-200">
          {text}
        </span>
      </div>
    </section>
  );
}
