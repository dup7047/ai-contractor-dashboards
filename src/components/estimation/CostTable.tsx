"use client";

import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
import { COST_LINES, LINE_LABELS, RATES_NOTE, rateFor } from "@/data/rates";
import type { CostLine, Finish } from "@/data/types";
import type { Estimate } from "@/lib/estimator";
import { formatCurrency, formatPercent } from "@/lib/format";

export function CostTable({
  est,
  finish,
  overrides,
  onOverride,
  onReset,
}: {
  est: Estimate;
  finish: Finish;
  overrides: Partial<Record<CostLine, number>>;
  onOverride: (l: CostLine, v: number) => void;
  onReset: (l: CostLine) => void;
}) {
  return (
    <div>
      <p data-testid="est-rates-note" className="mb-2 text-xs font-semibold text-muted">
        {RATES_NOTE}
      </p>
      <div role="region" aria-label="Editable cost table" tabIndex={0} className="max-w-full overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Cost lines with editable amounts; the total is the sum of the lines</caption>
          <thead>
            <tr className="border-b border-border text-xs text-muted">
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
                <tr key={l} className="border-b border-border">
                  <th scope="row" className="px-3 py-2 font-medium">{LINE_LABELS[l]}</th>
                  <td className="px-3 py-2">${rateFor(l, finish)}/sf</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        aria-label={`${LINE_LABELS[l]} amount in dollars`}
                        data-testid={`est-line-${l}`}
                        value={est.lines[l]}
                        onChange={(e) => onOverride(l, Math.max(0, Math.round(Number(e.target.value) || 0)))}
                        className="w-28 rounded-lg border border-slate-400 bg-card px-2 py-1.5 text-sm"
                      />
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
                  <td className="px-3 py-2">{est.cost ? formatPercent((est.lines[l] / est.cost) * 100, 1) : "0.0%"}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <th scope="row" className="px-3 py-2" colSpan={2}>Total cost</th>
              <td className="px-3 py-2" data-testid="est-total-cost">{formatCurrency(est.cost)}</td>
              <td className="px-3 py-2">100%</td>
            </tr>
            <tr>
              <th scope="row" className="px-3 py-2" colSpan={2}>Bid price</th>
              <td className="px-3 py-2" data-testid="est-bid">{formatCurrency(est.bid)}</td>
              <td />
            </tr>
            <tr>
              <th scope="row" className="px-3 py-2" colSpan={2}>Profit</th>
              <td className="px-3 py-2" data-testid="est-profit">{formatCurrency(est.profit)}</td>
              <td />
            </tr>
            <tr>
              <th scope="row" className="px-3 py-2" colSpan={2}>Margin on bid</th>
              <td className="px-3 py-2" data-testid="est-margin">{formatPercent(est.margin * 100, 1)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
