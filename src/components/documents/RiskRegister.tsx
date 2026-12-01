import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { StatusPill } from "@/components/ui/StatusPill";
import { SEVERITY_LABEL, type RiskRow } from "@/lib/contract";

export function RiskRegister({ rows }: { rows: RiskRow[] }) {
  return (
    <ScrollRegion label="Risk register (scrollable)">
      <table data-testid="risk-register" className="w-full min-w-[640px] text-left text-sm">
        <caption className="sr-only">Risk register</caption>
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            <th scope="col" className="px-3 py-2">Risk</th>
            <th scope="col" className="px-3 py-2">Severity</th>
            <th scope="col" className="px-3 py-2">Exposure</th>
            <th scope="col" className="px-3 py-2">Clause</th>
            <th scope="col" className="px-3 py-2">Owner action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-border align-top">
              <th scope="row" className="px-3 py-2 font-medium text-ink">{r.risk}</th>
              <td className="px-3 py-2"><StatusPill tone={r.severity === "high" ? "danger" : r.severity === "deadline" ? "warn" : "info"}>{SEVERITY_LABEL[r.severity]}</StatusPill></td>
              <td className="px-3 py-2">{r.exposure}</td>
              <td className="px-3 py-2">{r.clause}</td>
              <td className="px-3 py-2">{r.ownerAction}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
