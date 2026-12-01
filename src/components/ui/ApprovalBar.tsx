import { SecondaryButton, SolidButton } from "./PrimaryAction";

export function ApprovalBar({
  idPrefix,
  status,
  approveLabel,
  discardLabel = "Discard",
  onApprove,
  onDiscard,
  decided,
}: {
  idPrefix: string;
  status: string;
  approveLabel: string;
  discardLabel?: string;
  onApprove: () => void;
  onDiscard?: () => void;
  decided?: boolean;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <SolidButton data-testid={`${idPrefix}-approve`} onClick={onApprove} disabled={decided}>
        {approveLabel}
      </SolidButton>
      {onDiscard && (
        <SecondaryButton data-testid={`${idPrefix}-discard`} onClick={onDiscard} disabled={decided}>
          {discardLabel}
        </SecondaryButton>
      )}
      <span data-testid={`${idPrefix}-status`} role="status" aria-live="polite" className="text-sm font-medium text-ink">
        {status}
      </span>
    </div>
  );
}
