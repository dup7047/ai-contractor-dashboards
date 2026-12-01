import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { subcontractorsByProject } from "@/data/subcontractors";

export function SubcontractorTable({ projectId }: { projectId: "AT-001" | "AT-002" | "AT-003" }) {
  const subcontractors = subcontractorsByProject[projectId];
  return (
    <ScrollRegion label="Subcontractor assignments (scrollable)">
      <table data-testid="subcontractor-table" className="pm-table w-full min-w-[620px] text-left text-sm">
        <caption className="sr-only">Subcontractor assignments</caption>
        <thead>
          <tr className="border-b border-[#e5e7eb] bg-slate-50 pm-th">
            <th scope="col" className="px-3 py-2">Trade</th>
            <th scope="col" className="px-3 py-2">Company</th>
            <th scope="col" className="px-3 py-2 text-right">Crew</th>
            <th scope="col" className="px-3 py-2">Assigned tasks</th>
            <th scope="col" className="px-3 py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {subcontractors.map((s) => (
            <tr key={s.id} className="border-b border-[#eef0f3]">
              <th scope="row" className="px-3 py-2 font-medium text-ink">{s.trade}</th>
              <td className="px-3 py-2">{s.company}</td>
              <td className="px-3 py-2 text-right tabular-nums">{s.crew}</td>
              <td className="px-3 py-2">{s.tasks}</td>
              <td className="px-3 py-2">{s.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
