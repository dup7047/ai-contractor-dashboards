"use client";

import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
import { COST_LINES, LINE_LABELS, RATES_NOTE, rateFor } from "@/data/rates";
import type { CostLine, Finish } from "@/data/types";
import type { Estimate } from "@/lib/estimator";
import { formatCurrency, formatPercent } from "@/lib/format";
import { summaryFigures } from "./CostChart";
import { CheckIcon, ListIcon } from "./icons";
import "./estimation.css";

function Figure({ label, value, ok, testId }: { label: string; value: string; ok?: boolean; testId?: string }) {
  return (
    <label className="block">
      <span className="mb-0.5 block text-[11px] text-muted">{label}</span>
      <span className={`relative block rounded-md px-2.5 py-1.5 text-right text-sm tabular-nums text-ink ${ok ? "est-ok" : "border border-[#e5e7eb] bg-slate-50"}`}>
        <input readOnly tabIndex={-1} data-testid={testId} value={value} className="w-full bg-transparent pr-5 text-right outline-none" />
        {ok && (
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-green-700">
            <CheckIcon />
          </span>
        )}
      </span>
    </label>
  );
}

function Group({ title, children, delay }: { title: string; children: React.ReactNode; delay: string }) {
  return (
    <section aria-label={title} className={`est-card est-enter ${delay} flex flex-col gap-3 p-3.5`}>
      <h3 className="text-xs font-bold text-ink">{title}</h3>
      {children}
    </section>
  );
}

export function CostTable({
  est,
  finish,
  sqft,
  markupPct,
  overrides,
  onOverride,
  onReset,
}: {
  est: Estimate;
  finish: Finish;
  sqft: number;
  markupPct: number;
  overrides: Partial<Record<CostLine, number>>;
  onOverride: (l: CostLine, v: number) => void;
  onReset: (l: CostLine) => void;
}) {
  const f = summaryFigures(est);
  const perSf = (v: number) => (sqft ? `$${(v / sqft).toFixed(2)}` : "$0.00");
  return (
    <section aria-label="Expanded line-item editor" className="rounded-2xl bg-[#e6ecfa] p-3 ring-1 ring-[#d3dcf3] sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-bold text-ink"><ListIcon /> Expanded Item View</h3>
        <p data-testid="est-rates-note" className="text-xs font-semibold text-muted">
          {RATES_NOTE}
        </p>
      </div>
      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_8rem_6rem]">
        <p className="rounded-md border border-green-600 bg-white px-3 py-2 text-xs text-ink">
          Whole-floor fit-out: framing, drywall, finishes, MEP rough-in and punch list, Atlas Construction (NYC sample scope).
        </p>
        <Figure label="Quantity" value={sqft.toLocaleString("en-US")} />
        <Figure label="U/M" value="SF" />
      </div>
      <div role="region" aria-label="Editable cost table" tabIndex={0} className="mb-3 max-w-full overflow-x-auto rounded-xl bg-white ring-1 ring-[#e5e7eb]">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Cost lines with editable amounts; the total is the sum of the lines</caption>
          <thead>
            <tr className="border-b border-[#e5e7eb] text-xs text-muted">
              <th scope="col" className="px-3 py-2">Line</th>
              <th scope="col" className="px-3 py-2">Rate</th>
              <th scope="col" className="px-3 py-2">Amount</th>
              <th scope="col" className="px-3 py-2">Share</th>
            </tr>
          </thead>
          <tbody>
            {COST_LINES.map((l) => {
              const edited = overrides[l] !== undefined;
              return (
                <tr key={l} className="border-b border-[#e5e7eb] transition-colors hover:bg-slate-50">
                  <th scope="row" className="px-3 py-2 font-medium">{LINE_LABELS[l]}</th>
                  <td className="px-3 py-2 tabular-nums">${rateFor(l, finish)}/sf</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="relative inline-flex items-center">
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          aria-label={`${LINE_LABELS[l]} amount in dollars`}
                          data-testid={`est-line-${l}`}
                          value={est.lines[l]}
                          onChange={(e) => onOverride(l, Math.max(0, Math.round(Number(e.target.value) || 0)))}
                          className={`${edited ? "est-ok" : "est-field"} w-32 rounded-md px-2 py-1.5 text-right text-sm tabular-nums ${edited ? "pl-7" : ""}`}
                        />
                        {edited && (
                          <span className="pointer-events-none absolute left-2 text-green-700">
                            <CheckIcon />
                          </span>
                        )}
                      </span>
                      {edited && (
                        <>
                          <StatusPill tone="warn">Edited</StatusPill>
                          <SecondaryButton data-testid={`est-line-reset-${l}`} onClick={() => onReset(l)} className="!px-2 !py-1 text-xs">
                            Reset line
                          </SecondaryButton>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2 tabular-nums">{est.cost ? formatPercent((est.lines[l] / est.cost) * 100, 1) : "0.0%"}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <th scope="row" className="px-3 py-2" colSpan={2}>Total cost</th>
              <td className="px-3 py-2 tabular-nums" data-testid="est-total-cost">{formatCurrency(est.cost)}</td>
              <td className="px-3 py-2">100%</td>
            </tr>
            <tr>
              <th scope="row" className="px-3 py-2" colSpan={2}>Margin on bid</th>
              <td className="px-3 py-2 tabular-nums" data-testid="est-margin">{formatPercent(est.margin * 100, 1)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      <details data-testid="est-figures-details" className="group">
        <summary className="cursor-pointer rounded-md py-1 text-xs font-bold text-ink">Overhead, profit, cost and price figures</summary>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Group title="Overhead Figures" delay={"est-d1"}>
          <Figure label="Overhead (% of direct cost)" value={`${f.overheadPct.toFixed(2)}%`} ok />
          <Figure label="Overhead ($)" value={formatCurrency(f.overhead)} ok />
        </Group>
        <Group title="Profit Figures" delay={"est-d2"}>
          <Figure label="Profit markup (% of cost)" value={`${markupPct.toFixed(4)}`} ok />
          <Figure label="Profit ($)" value={formatCurrency(est.profit)} ok />
        </Group>
        <Group title="Cost Figures" delay={"est-d3"}>
          <Figure label="Unit cost ($/sf)" value={perSf(est.cost)} />
          <Figure label="Total cost ($)" value={formatCurrency(est.cost)} />
        </Group>
        <Group title="Estimate Price" delay={"est-d3"}>
          <Figure label="Unit price ($/sf)" value={perSf(est.bid)} ok />
          <Figure label="Total price ($)" value={formatCurrency(est.bid)} ok />
        </Group>
      </div>
      </details>
    </section>
  );
}
