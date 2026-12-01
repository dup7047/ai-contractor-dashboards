import { SolidButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
import type { FollowUp } from "@/data/types";

export function FollowUps({ items, onApprove }: { items: FollowUp[]; onApprove: (id: string) => void }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((f) => (
        <li key={f.id} data-testid={`followup-${f.id}`} className="rounded-lg border border-border bg-card p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-ink">{f.title}</span>
            <StatusPill tone={f.status === "approved" ? "ok" : "warn"}>{f.status === "approved" ? "Approved (demo, not sent)" : "Draft, awaiting approval"}</StatusPill>
          </div>
          <p className="mt-1 text-muted">{f.message}</p>
          <div className="mt-2">
            <SolidButton data-testid={`followup-approve-${f.id}`} disabled={f.status === "approved"} onClick={() => onApprove(f.id)}>Approve draft follow-up (demo, not sent)</SolidButton>
          </div>
        </li>
      ))}
    </ul>
  );
}
