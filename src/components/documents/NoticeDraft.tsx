import { ApprovalBar } from "@/components/ui/ApprovalBar";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { addBusinessDays, DEMO_TODAY, formatDate } from "@/lib/demoDate";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const dayWord = (n: number) => (WORDS[n] ? `${WORDS[n]} (${n})` : String(n));

export function NoticeDraft({ status, available, onDraft, onApprove, onDiscard, days, onDays }: { status: "none" | "draft" | "approved" | "discarded"; available: boolean; onDraft: () => void; onApprove: () => void; onDiscard: () => void; days: number; onDays: (n: number) => void }) {
  const text =
    status === "approved" ? "Approved (demo, not sent)" : status === "discarded" ? "Discarded (demo, not sent)" : "Draft reminder, awaiting approval (demo, not sent)";
  return (
    <div className="flex flex-col gap-3">
      <div>
        <SecondaryButton data-testid="notice-draft-button" disabled={!available} onClick={onDraft}>Draft change-notice reminder</SecondaryButton>
        {!available && <p className="mt-1 text-xs text-muted">Not found in the agreement: no §12.1 change-notice clause.</p>}
      </div>
      <div data-testid="notice-days-control" className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Notice window (business days)</span>
        <button type="button" aria-label="Decrease notice days" data-testid="notice-days-dec" disabled={days <= 1} onClick={() => onDays(days - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-border bg-white font-bold disabled:opacity-40">−</button>
        <input type="number" min={1} max={30} aria-label="Notice window in business days" data-testid="notice-days-input" value={days} onChange={(e) => onDays(Math.min(30, Math.max(1, Math.round(Number(e.target.value)) || 1)))} className="w-16 rounded-md border border-border px-2 py-1 text-right tabular-nums" />
        <button type="button" aria-label="Increase notice days" data-testid="notice-days-inc" disabled={days >= 30} onClick={() => onDays(days + 1)} className="grid h-8 w-8 place-items-center rounded-full border border-border bg-white font-bold disabled:opacity-40">+</button>
        <span data-testid="notice-deadline" className="font-semibold tabular-nums text-ink">Notice due {formatDate(addBusinessDays(DEMO_TODAY, days))}</span>
      </div>
      {(status === "draft" || status === "approved" || status === "discarded") && (
        <section aria-label="Notice reminder draft" className="rounded-lg border border-border bg-card p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2"><SimulatedBadge /><span className="rounded-full border border-amber-700 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">Draft only, not sent</span></div>
          <div data-testid="notice-draft" className="rounded-lg border border-border bg-surface p-3 text-sm">
            <p className="font-semibold">Reminder: change-order notice window</p>
            <p className="mt-1">
              Under §12.1, written notice of any claimed change in the Work must be provided within {dayWord(days)} business days after the Contractor becomes aware of the change. Example: a change identified on {formatDate(DEMO_TODAY)} requires written notice by {formatDate(addBusinessDays(DEMO_TODAY, days))}. Per §12.2, no change proceeds without a signed Change Order.
            </p>
          </div>
          <ApprovalBar idPrefix="notice" status={text} approveLabel="Approve reminder (demo, not sent)" onApprove={onApprove} onDiscard={onDiscard} decided={status !== "draft"} />
        </section>
      )}
    </div>
  );
}
