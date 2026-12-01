import { ScrollRegion } from "@/components/ui/ScrollRegion";
import type { CallRecord } from "@/data/types";
import { formatDate } from "@/lib/demoDate";

export function CallHistory({ calls }: { calls: CallRecord[] }) {
  return (
    <ScrollRegion label="Call history (scrollable)">
      <table data-testid="call-history" className="w-full min-w-[640px] text-left text-sm">
        <caption className="sr-only">Call history</caption>
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            <th scope="col" className="px-3 py-2">Call</th>
            <th scope="col" className="px-3 py-2">Date</th>
            <th scope="col" className="px-3 py-2">Caller</th>
            <th scope="col" className="px-3 py-2">Summary</th>
            <th scope="col" className="px-3 py-2">Outcome</th>
            <th scope="col" className="px-3 py-2">Duration</th>
          </tr>
        </thead>
        {[...calls].reverse().map((c) => (
          <tbody key={c.id} data-testid={`call-history-row-${c.id}`} className="border-b border-border align-top">
            <tr>
              <th scope="row" className="px-3 py-2 font-medium text-ink">{c.id}</th>
              <td className="px-3 py-2">{formatDate(c.date)}</td>
              <td className="px-3 py-2">{c.caller}</td>
              <td className="px-3 py-2">{c.summary}</td>
              <td className="px-3 py-2">{c.outcome}</td>
              <td className="px-3 py-2">{c.duration}</td>
            </tr>
            <tr>
              <td colSpan={6} className="px-3 pb-2">
                <details>
                  <summary className="cursor-pointer text-xs font-semibold text-teal-700">View transcript for {c.id}</summary>
                  <ul className="mt-1 space-y-1 text-xs">
                    {c.transcript.map((t, i) => (
                      <li key={i}><strong>{t.speaker}</strong> <span className="text-muted">{t.offset}</span>: {t.text}</li>
                    ))}
                  </ul>
                </details>
              </td>
            </tr>
          </tbody>
        ))}
      </table>
    </ScrollRegion>
  );
}
