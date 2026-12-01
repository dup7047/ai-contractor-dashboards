import { featureStatus } from "@/data/featureStatus";
import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { StatusPill } from "@/components/ui/StatusPill";

export function StatusMatrix() {
  return (
    <>
      <ul className="rounded-2xl border border-border bg-card p-4 text-sm shadow-card">
        <li><strong>Live</strong>: works fully in the browser.</li>
        <li><strong>Simulated</strong>: deterministic rules or a script stand in for AI or an integration.</li>
        <li><strong>Future</strong>: not built in this demo.</li>
      </ul>
      <ScrollRegion label="Feature status matrix">
        <table data-testid="status-table" className="w-full min-w-[640px] border-collapse rounded-2xl border border-border bg-card text-sm shadow-card">
          <caption className="sr-only">Feature status matrix</caption>
          <thead>
            <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-600">
              <th scope="col" className="px-3 py-2">Feature</th>
              <th scope="col" className="px-3 py-2">Module</th>
              <th scope="col" className="px-3 py-2">Status</th>
              <th scope="col" className="px-3 py-2">How it works</th>
            </tr>
          </thead>
          <tbody>
            {featureStatus.map((r) => (
              <tr key={r.key} data-testid={`status-row-${r.key}`} className="border-t border-border">
                <th scope="row" className="px-3 py-2 text-left font-medium">{r.feature}</th>
                <td className="px-3 py-2">{r.module}</td>
                <td className="px-3 py-2">
                  <StatusPill tone={r.status === "Live" ? "ok" : r.status === "Simulated" ? "info" : "neutral"}>{r.status}</StatusPill>
                </td>
                <td className="px-3 py-2 text-muted">{r.how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </>
  );
}
