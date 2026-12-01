import { ScrollRegion } from "@/components/ui/ScrollRegion";
import type { Lead } from "@/data/types";

export function LeadsTable({ leads }: { leads: Lead[] }) {
  return (
    <ScrollRegion label="Leads (scrollable)">
      <table data-testid="leads-table" className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">Leads</caption>
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            {["Lead", "Caller", "Scope", "Location", "Timeline", "Budget", "Contact", "Next step"].map((h) => <th key={h} scope="col" className="px-3 py-2">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {leads.map((l) => (
            <tr key={l.id} className="border-b border-border">
              <th scope="row" className="px-3 py-2 font-medium text-ink">{l.id}</th>
              <td className="px-3 py-2">{l.caller}</td>
              <td className="px-3 py-2">{l.scope}</td>
              <td className="px-3 py-2">{l.location}</td>
              <td className="px-3 py-2">{l.timeline}</td>
              <td className="px-3 py-2">{l.budget}</td>
              <td className="px-3 py-2">{l.contact}</td>
              <td className="px-3 py-2">{l.nextStep}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
