import { EmptyState } from "@/components/ui/EmptyState";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { DEMO_TODAY, formatDate } from "@/lib/demoDate";
import { REPORT_FIELD_KEYS, REPORT_FIELD_LABELS } from "@/lib/siteReport";
import type { SiteReport } from "@/state/types";

export function DailyReport({ report, projectLabel, onDownload }: { report: SiteReport | null; projectLabel: string; onDownload: () => void }) {
  return (
    <div data-testid="report-output" aria-live="polite" className="print-area">
      {!report ? (
        <EmptyState title="No report yet">Use “Generate daily report” to turn the site note into a structured report.</EmptyState>
      ) : (
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-teal-700">Daily site report · {projectLabel} · {formatDate(DEMO_TODAY, "weekday")}</h3>
            <SimulatedBadge />
          </div>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Daily report fields</caption>
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th scope="col" className="px-2 py-1.5">Category</th>
                <th scope="col" className="px-2 py-1.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {REPORT_FIELD_KEYS.map((k) => {
                const f = report.fields[k];
                const unknown = f.value === "Unknown";
                return (
                  <tr key={k} data-testid={`report-field-${k}`} className="border-b border-border align-top">
                    <th scope="row" className="px-2 py-1.5 font-medium text-ink">{REPORT_FIELD_LABELS[k]}</th>
                    <td className={`px-2 py-1.5 ${unknown ? "text-muted" : ""}`}>
                      {unknown ? (
                        <span className="inline-block rounded-full border border-slate-400 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">Unknown</span>
                      ) : (
                        f.value
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div data-testid="report-additional-notes" className="mt-3 text-sm">
            <h4 className="text-xs font-semibold text-ink">Additional notes</h4>
            {report.additionalNotes.length === 0 ? (
              <p className="text-muted">None. Every sentence in the note was mapped to a field.</p>
            ) : (
              <ul className="list-disc pl-5">
                {report.additionalNotes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            )}
          </div>
          <div data-print-hide className="mt-3 flex flex-wrap gap-2">
            <SecondaryButton data-testid="report-download" onClick={onDownload}>Download report (.txt)</SecondaryButton>
            <SecondaryButton data-testid="report-print" onClick={() => window.print()}>Print / Save as PDF</SecondaryButton>
          </div>
        </div>
      )}
    </div>
  );
}
