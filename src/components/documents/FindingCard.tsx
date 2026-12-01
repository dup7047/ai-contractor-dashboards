import { SEVERITY_LABEL, type Finding, type Severity } from "@/lib/contract";
import s from "./documents.module.css";

const STYLE: Record<Severity, { head: string; box: string }> = {
  high: { head: "text-red-700", box: "border-l-red-600" },
  deadline: { head: "text-orange-800", box: "border-l-orange-500" },
  medium: { head: "text-yellow-900", box: "border-l-yellow-500" },
  info: { head: "text-slate-700", box: "border-l-slate-400" },
};
const btn = "rounded-lg border border-[#e5e7eb] bg-white px-2.5 py-1.5 text-xs font-semibold text-teal-800 shadow-sm transition-colors hover:bg-teal-50";

export function FindingCard({ finding, onSource }: { finding: Finding; onSource: (clauseId: string) => void }) {
  const st = STYLE[finding.severity];
  return (
    <li data-testid={`finding-${finding.id}`} className={`${s.rise} ${s.lift} rounded-xl border border-l-4 border-[#e5e7eb] bg-white p-3 ${st.box}`}>
      <p className={`text-sm font-bold ${st.head}`}>{SEVERITY_LABEL[finding.severity]}</p>
      <p className="text-sm font-semibold text-ink">{finding.title}</p>
      <p className={`mt-0.5 text-lg font-bold tabular-nums ${finding.severity === "high" ? "text-red-700" : "text-teal-800"}`}>{finding.value}</p>
      {finding.detail && <p className="text-xs text-slate-700">{finding.detail}</p>}
      <blockquote className="mt-2 border-l-2 border-slate-300 pl-3 font-serif text-xs italic text-ink">“{finding.quote}”</blockquote>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={btn} data-testid={`finding-source-${finding.id}`} onClick={() => onSource(finding.clauseId)}>
          View source §{finding.clauseId}
        </button>
        {finding.sources
          .filter((x) => x.clauseId !== finding.clauseId)
          .map((x) => (
            <button type="button" className={btn} key={x.clauseId} data-testid={`finding-source-${finding.id}-${x.clauseId.replace(".", "-")}`} onClick={() => onSource(x.clauseId)}>
              View source §{x.clauseId}
            </button>
          ))}
      </div>
    </li>
  );
}
