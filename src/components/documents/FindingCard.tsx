import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { StatusPill, type PillTone } from "@/components/ui/StatusPill";
import { SEVERITY_LABEL, type Finding, type Severity } from "@/lib/contract";

const TONE: Record<Severity, PillTone> = { high: "danger", deadline: "warn", medium: "info", info: "neutral" };

export function FindingCard({ finding, onSource }: { finding: Finding; onSource: (clauseId: string) => void }) {
  return (
    <li data-testid={`finding-${finding.id}`} className="rounded-lg border border-border bg-card p-3">
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill tone={TONE[finding.severity]}>{SEVERITY_LABEL[finding.severity]}</StatusPill>
        <span className="text-sm font-semibold text-ink">{finding.title}</span>
      </div>
      <p className={`mt-1 text-lg font-bold ${finding.severity === "high" ? "text-red-700" : "text-teal-700"}`}>{finding.value}</p>
      {finding.detail && <p className="text-xs text-muted">{finding.detail}</p>}
      <blockquote className="mt-2 border-l-4 border-slate-300 pl-3 text-sm italic text-ink">“{finding.quote}”</blockquote>
      <div className="mt-2 flex flex-wrap gap-2">
        <SecondaryButton data-testid={`finding-source-${finding.id}`} onClick={() => onSource(finding.clauseId)}>
          View source §{finding.clauseId}
        </SecondaryButton>
        {finding.sources
          .filter((s) => s.clauseId !== finding.clauseId)
          .map((s) => (
            <SecondaryButton key={s.clauseId} data-testid={`finding-source-${finding.id}-${s.clauseId.replace(".", "-")}`} onClick={() => onSource(s.clauseId)}>
              View source §{s.clauseId}
            </SecondaryButton>
          ))}
      </div>
    </li>
  );
}
