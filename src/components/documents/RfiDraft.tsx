import { useState } from "react";
import { ApprovalBar } from "@/components/ui/ApprovalBar";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";

export type RfiStatus = "none" | "draft" | "approved" | "discarded";

export function RfiDraft({ exhibit }: { exhibit: string | null }) {
  const [status, setStatus] = useState<RfiStatus>("none");
  const text = status === "approved" ? "Approved (demo, not sent)" : status === "discarded" ? "Discarded (demo, not sent)" : "Draft RFI, awaiting approval (demo, not sent)";
  return (
    <div className="flex flex-col gap-3">
      <div>
        <SecondaryButton data-testid="rfi-draft-button" disabled={!exhibit} onClick={() => setStatus("draft")}>Draft RFI{exhibit ? ` for missing ${exhibit}` : ""}</SecondaryButton>
        <span className="ml-2 rounded-full border border-teal-700 bg-teal-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-teal-800">SIMULATED / DEMO</span>
        {!exhibit && <p className="mt-1 text-xs text-slate-700">No missing exhibit flagged in this agreement.</p>}
      </div>
      {status !== "none" && exhibit && (
        <section aria-label="RFI draft" className="rounded-lg border border-border bg-card p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2"><SimulatedBadge /><span className="rounded-full border border-amber-700 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">Draft only, not sent</span></div>
          <div data-testid="rfi-draft" className="rounded-lg border border-border bg-surface p-3 text-sm">
            <p className="font-semibold">RFI: {exhibit} not included with the agreement</p>
            <p className="mt-1">To: Harborview Office Partners (Owner). Section 9.1 references {exhibit}, but it was not included in the document set provided. Please send the complete {exhibit} so the warranty terms can be reviewed and confirmed before work proceeds.</p>
          </div>
          <ApprovalBar idPrefix="rfi" status={text} approveLabel="Approve RFI (demo, not sent)" onApprove={() => setStatus("approved")} onDiscard={() => setStatus("discarded")} decided={status !== "draft"} />
        </section>
      )}
    </div>
  );
}
