import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { DEMO_TODAY, formatDate } from "@/lib/demoDate";
import { REPORT_FIELD_KEYS, REPORT_FIELD_LABELS } from "@/lib/siteReport";
import type { SiteReport } from "@/state/types";
import { SparklesIcon } from "./icons";

const btn = "pm-focus rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-700 hover:text-teal-800";

export function DailyReport({ report, projectLabel, onDownload }: { report: SiteReport | null; projectLabel: string; onDownload: () => void }) {
  return (
    <div data-testid="report-output" aria-live="polite" className="print-area pm-print">
      {!report ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
          <p className="font-semibold text-slate-900">No report yet</p>
          <p className="mt-1 text-sm text-muted">Use “Generate daily report” to turn the site note into a structured report.</p>
        </div>
      ) : (
        <div className="pm-rise rounded-xl border border-[#e5e7eb] bg-white">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#e5e7eb] px-4 py-3">
            <h3 className="text-sm font-bold text-slate-900">Daily site report · {projectLabel} · {formatDate(DEMO_TODAY, "weekday")}</h3>
            <SimulatedBadge />
          </div>
          <table className="pm-table w-full text-left text-sm">
            <caption className="sr-only">Daily report fields</caption>
            <thead>
              <tr className="border-b border-[#e5e7eb] bg-slate-50">
                <th scope="col" className="pm-th w-2/5 px-4 py-2">Category</th>
                <th scope="col" className="pm-th px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const rows = report.trades?.length
                  ? [
                      { key: "workforce", label: REPORT_FIELD_LABELS.workforce },
                      ...report.trades,
                      { key: "materialDelivery", label: REPORT_FIELD_LABELS.materialDelivery },
                      { key: "scheduleRisk", label: REPORT_FIELD_LABELS.scheduleRisk },
                    ]
                  : REPORT_FIELD_KEYS.filter((k) => k !== "recommendedAction").map((k) => ({ key: k, label: REPORT_FIELD_LABELS[k] }));
                return rows.map((row) => {
                  const f = report.fields[row.key];
                  const unknown = !f || f.value === "Unknown";
                  return (
                    <tr key={row.key} data-testid={`report-field-${row.key}`} className="border-b border-[#eef0f3] align-top">
                      <th scope="row" className="px-4 py-2.5 font-medium text-slate-900">{row.label}</th>
                      <td className="px-4 py-2.5 text-slate-800">
                        {unknown ? <span className="inline-block rounded-full border border-slate-400 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">Unknown</span> : f.value}
                      </td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
          {(() => {
            const none = report.fields.recommendedAction.value === "Unknown";
            return (
              <div data-testid="report-field-recommendedAction" data-state={none ? "none" : "recommended"} className={`m-4 rounded-xl border p-4 ${none ? "border-slate-300 bg-slate-50" : "border-teal-700/40 bg-teal-50 shadow-[inset_4px_0_0_#0f766e]"}`}>
                <h4 className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide ${none ? "text-slate-600" : "text-teal-800"}`}>{!none && <SparklesIcon width={14} height={14} />}{REPORT_FIELD_LABELS.recommendedAction}</h4>
                <p className="mt-1.5 text-[15px] font-semibold leading-snug text-slate-900">
                  {none ? (
                    <>
                      <span className="inline-block rounded-full border border-slate-400 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">Unknown</span>
                      <span className="ml-2 text-sm font-normal text-slate-600">No action recommended</span>
                    </>
                  ) : (
                    report.fields.recommendedAction.value
                  )}
                </p>
              </div>
            );
          })()}
          <div data-testid="report-additional-notes" className="px-4 pb-3 text-sm">
            <h4 className="pm-th mb-1">Additional notes</h4>
            {report.additionalNotes.length === 0 ? (
              <p className="text-muted">None. Every sentence in the note was mapped to a field.</p>
            ) : (
              <ul className="list-disc pl-5 text-slate-800">{report.additionalNotes.map((n, i) => <li key={i}>{n}</li>)}</ul>
            )}
          </div>
          <div data-print-hide className="flex flex-wrap gap-2 border-t border-[#e5e7eb] px-4 py-3">
            <button type="button" className={btn} data-testid="report-download" onClick={onDownload}>Download report (.txt)</button>
            <button type="button" className={btn} data-testid="report-print" onClick={() => window.print()}>Print / Save as PDF</button>
          </div>
        </div>
      )}
    </div>
  );
}
