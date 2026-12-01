import { useState } from "react";
import { ApprovalBar } from "@/components/ui/ApprovalBar";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";

export type RfiStatus = "none" | "draft" | "approved" | "discarded";

export function RfiDraft({ exhibit, facts = [], owner = "the Owner" }: { exhibit: string | null; facts?: string[]; owner?: string }) {
  const has = facts.length > 0 || !!exhibit;
  const [status, setStatus] = useState<RfiStatus>("none");
  const text = status === "approved" ? "Approved (demo, not sent)" : status === "discarded" ? "Discarded (demo, not sent)" : "Draft RFI, awaiting approval (demo, not sent)";
  return (
    <div className="flex flex-col gap-3">
      <div>
        <SecondaryButton data-testid="rfi-draft-button" disabled={!has} onClick={() => setStatus("draft")}>Draft RFI{exhibit ? ` for missing ${exhibit}` : has ? ` for ${facts.length} missing fact${facts.length === 1 ? "" : "s"}` : ""}</SecondaryButton>
        <span className="ml-2 rounded-full border border-teal-700 bg-teal-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-teal-800">SIMULATED / DEMO</span>
        {!has && <p className="mt-1 text-xs text-slate-700">No missing facts flagged in this agreement.</p>}
      </div>
      {status !== "none" && has && (
        <section aria-label="RFI draft" className="rounded-lg border border-border bg-card p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2"><SimulatedBadge /><span className="rounded-full border border-amber-700 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">Draft only, not sent</span></div>
          <div data-testid="rfi-draft" className="rounded-lg border border-border bg-surface p-3 text-sm">
            <p className="font-semibold">RFI: {facts.length} missing item{facts.length === 1 ? "" : "s"} in the agreement</p>
            <p className="mt-1">To: {owner} (Owner). While reviewing the agreement we found the following gaps. Please clarify or provide each before work proceeds:</p>
            <ul className="mt-1 list-disc pl-5">
              {facts.map((f) => <li key={f}>{f}</li>)}
            </ul>
            {exhibit && <p className="mt-1">Please send the complete {exhibit} so the referenced terms can be reviewed and confirmed.</p>}
          </div>
          <ApprovalBar idPrefix="rfi" status={text} approveLabel="Approve RFI (demo, not sent)" onApprove={() => setStatus("approved")} onDiscard={() => setStatus("discarded")} decided={status !== "draft"} />
        </section>
      )}
    </div>
  );
}
