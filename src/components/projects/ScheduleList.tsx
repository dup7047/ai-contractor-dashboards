import { ScrollRegion } from "@/components/ui/ScrollRegion";
import { StatusPill } from "@/components/ui/StatusPill";
import type { GanttTask } from "@/data/types";
import { DEMO_TODAY, formatDate } from "@/lib/demoDate";
import { effectiveDates } from "./Gantt";

export function ScheduleList({ tasks }: { tasks: GanttTask[] }) {
  return (
    <ScrollRegion label="Schedule list (scrollable)">
      <table className="pm-table w-full min-w-[520px] text-left text-sm">
        <caption className="sr-only">Schedule tasks</caption>
        <thead>
          <tr className="border-b border-[#e5e7eb] bg-slate-50 pm-th">
            <th scope="col" className="px-3 py-2">Task</th>
            <th scope="col" className="px-3 py-2">Start</th>
            <th scope="col" className="px-3 py-2">End</th>
            <th scope="col" className="px-3 py-2">Depends on</th>
            <th scope="col" className="px-3 py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => {
            const { start, end } = effectiveDates(t);
            const status = t.delayedDays ? `Delayed ${t.delayedDays} days` : end < DEMO_TODAY ? "Complete" : start <= DEMO_TODAY ? "In progress" : "Scheduled";
            return (
              <tr key={t.id} className={`border-b border-[#eef0f3] ${t.delayedDays ? "text-orange-800" : ""}`}>
                <th scope="row" className={`px-3 py-2 font-medium ${t.delayedDays ? "text-orange-800" : "text-ink"}`}>{t.name}</th>
                <td className="px-3 py-2">{formatDate(start)}</td>
                <td className="px-3 py-2">{formatDate(end)}</td>
                <td className="px-3 py-2">{t.dependsOn ? tasks.find((x) => x.id === t.dependsOn)?.name : "None"}</td>
                <td className="px-3 py-2"><StatusPill tone={t.delayedDays ? "orange" : status === "Complete" ? "ok" : "neutral"}>{status}</StatusPill></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
