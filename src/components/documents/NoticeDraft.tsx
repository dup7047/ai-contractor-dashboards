import { ApprovalBar } from "@/components/ui/ApprovalBar";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { addBusinessDays, DEMO_TODAY, formatDate } from "@/lib/demoDate";

export function NoticeDraft({ status, available, days, onDraft, onApprove, onDiscard }: { status: "none" | "draft" | "approved" | "discarded"; available: boolean; days?: string; onDraft: () => void; onApprove: () => void; onDiscard: () => void }) {
  const n = parseInt(days ?? "", 10) || 5;
  const text =
    status === "approved" ? "Approved (demo, not sent)" : status === "discarded" ? "Discarded (demo, not sent)" : "Draft reminder, awaiting approval (demo, not sent)";
  return (
    <div className="flex flex-col gap-3">
      <div>
        <SecondaryButton data-testid="notice-draft-button" disabled={!available} onClick={onDraft}>Draft change-notice reminder</SecondaryButton>
        {!available && <p className="mt-1 text-xs text-muted">Not found in the agreement: no §12.1 change-notice clause.</p>}
      </div>
      {(status === "draft" || status === "approved" || status === "discarded") && (
        <section aria-label="Notice reminder draft" className="rounded-lg border border-border bg-card p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2"><SimulatedBadge /><span className="rounded-full border border-amber-700 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">Draft only, not sent</span></div>
          <div data-testid="notice-draft" className="rounded-lg border border-border bg-surface p-3 text-sm">
            <p className="font-semibold">Reminder: change-order notice window</p>
            <p className="mt-1">
              Under §12.1, written notice of any claimed change in the Work must be provided within {n} business days after the Contractor becomes aware of the change. Example: a change identified on {formatDate(DEMO_TODAY)} requires written notice by {formatDate(addBusinessDays(DEMO_TODAY, n))}. Per §12.2, no change proceeds without a signed Change Order.
            </p>
          </div>
          <ApprovalBar idPrefix="notice" status={text} approveLabel="Approve reminder (demo, not sent)" onApprove={onApprove} onDiscard={onDiscard} decided={status !== "draft"} />
        </section>
      )}
    </div>
  );
}
