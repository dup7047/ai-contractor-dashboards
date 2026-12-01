import type { Opportunity, OppStage } from "@/data/types";
import { formatDate } from "@/lib/demoDate";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { isInboundOpportunityId } from "@/lib/inboundOpportunity";
import { effectiveStage } from "@/lib/opportunities";
import { IconCalendar } from "./Icons";
import { fitLabel, valueLabel, avatarBg, fitTone, initials, ownerOf, tier } from "./crm";
import "./opportunities.module.css";

const STAGES: { key: OppStage; label: string }[] = [
  { key: "discovery", label: "Discovery" },
  { key: "qualification", label: "Qualification" },
  { key: "proposal", label: "Proposal" },
  { key: "approval", label: "Approval" },
];
const SHOWN = 3;

function Avatar({ name, title }: { name: string; title: string }) {
  return (
    <span title={title} aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[9px] font-bold text-white ring-2 ring-[#16233f] ${avatarBg(name)}`}>
      {initials(name)}
    </span>
  );
}

export function PipelineBoard({
  rows,
  decisions,
  selectedId,
  selectedStage,
  onSelect,
}: {
  rows: Opportunity[];
  decisions: Record<string, "approved" | "rejected">;
  selectedId: string;
  selectedStage: OppStage | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ol aria-label="Pipeline stages" className="grid grid-cols-4 gap-3">
      {STAGES.map((s, si) => {
        const list = rows.filter((o) => effectiveStage(o, decisions) === s.key);
        const total = list.reduce((a, o) => a + o.value, 0);
        const on = selectedStage === s.key;
        return (
          <li
            key={s.key}
            data-testid={`bd-stage-${s.key}`}
            aria-current={on ? "step" : undefined}
            style={{ animationDelay: `${si * 60}ms` }}
            className={`bd-rise min-w-0 rounded-2xl border bg-[#0e192f] p-2.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.7)] ${on ? "border-sky-400/60 ring-1 ring-sky-400/30" : "border-white/10"}`}
          >
            <div className="rounded-xl bg-white/5 px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">
                  {s.label}
                  {on ? <span className="ml-1.5 text-[10px] font-semibold text-sky-300">(selected)</span> : null}
                </h3>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-200">{list.length}</span>
              </div>
              <p className="text-xs font-medium tabular-nums text-slate-300">{total > 0 ? `${formatCompactCurrency(total)} total` : "—"}</p>
            </div>
            <ul className="mt-2 space-y-2" aria-label={`${s.label} opportunities`}>
              {(() => {
                const inbound = list.filter((o) => isInboundOpportunityId(o.id));
                const rest = list.filter((o) => !isInboundOpportunityId(o.id));
                return [...inbound, ...rest].slice(0, Math.max(SHOWN, inbound.length));
              })().map((o) => {
                const t = tier(o.value);
                const sel = o.id === selectedId;
                const owner = ownerOf(o);
                return (
                  <li key={o.id} data-testid={`opp-kcard-${o.id}`} className={`bd-lift rounded-xl border bg-[#15233f] p-3 ${sel ? "border-sky-400/70" : "border-white/10"}`}>
                    <button type="button" aria-pressed={sel} onClick={() => onSelect(o.id)} title={o.title} className="block w-full whitespace-normal break-words text-left text-[13px] font-semibold leading-snug text-white hover:text-sky-200">
                      {o.title}
                    </button>
                    {isInboundOpportunityId(o.id) && <p data-testid={`inbound-badge-${o.id}`} className="text-[10px] font-semibold uppercase tracking-wide text-emerald-300">Inbound</p>}
                    <p className="truncate text-[11px] text-slate-400">{o.type} · {o.neighborhood}</p>
                    <p className="mt-1.5 text-lg font-bold tabular-nums text-white">{valueLabel(o.value, formatCurrency)}</p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-300">
                      <span>Fit</span>
                      <span className="font-semibold tabular-nums text-white">{fitLabel(o.fitScore)}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                      <div className={`bd-grow h-full rounded-full ${fitTone(o.fitScore)}`} style={{ width: `${o.fitScore}%` }} />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="flex -space-x-1.5">
                        <Avatar name={o.customer.org} title={`Company: ${o.customer.org}`} />
                        <Avatar name={owner} title={`Owner: ${owner}`} />
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-300">
                        <IconCalendar size={12} />
                        Due {formatDate(o.deadline)}
                      </span>
                    </div>
                    <span className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${t.cls}`}>{t.label}</span>
                  </li>
                );
              })}
              {list.length === 0 && <li className="px-2 py-4 text-center text-xs text-slate-400">No opportunities in this stage</li>}
              {list.length > SHOWN && <li className="px-2 py-1 text-center text-[11px] text-slate-400">+{list.length - SHOWN} more in ranked list below</li>}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
