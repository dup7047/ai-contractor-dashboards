"use client";

import { useState } from "react";
import { COST_LINES, FINISH_LABELS, LINE_LABELS, PROJECT_TYPES } from "@/data/rates";
import type { Finish } from "@/data/types";
import type { Estimate } from "@/lib/estimator";
import { formatCurrency } from "@/lib/format";
import { CalcIcon } from "./icons";
import "./estimation.css";

export const MIN_SQFT = 500;
export const MAX_SQFT = 50000;

export function ScopeForm({
  projectType,
  sqft,
  finish,
  markupPct,
  note,
  est,
  onType,
  onSqft,
  onFinish,
  onMarkup,
}: {
  projectType: string;
  sqft: number;
  finish: Finish;
  markupPct: number;
  note: string;
  est: Estimate;
  onType: (t: string) => void;
  onSqft: (n: number) => void;
  onFinish: (f: Finish) => void;
  onMarkup: (n: number) => void;
}) {
  const [draft, setDraft] = useState<{ text: string; base: number } | null>(null);
  // A draft only applies while the stored value it was typed against is unchanged.
  const text = draft && draft.base === sqft ? draft.text : String(sqft);
  const setText = (t: string) => setDraft({ text: t, base: sqft });
  const n = Number(text);
  const invalid = text.trim() === "" || !Number.isFinite(n) || n < MIN_SQFT || n > MAX_SQFT;
  const label = "mb-1.5 block text-sm font-medium text-muted";
  const clampM = (v: number) => Math.min(40, Math.max(0, Number.isFinite(v) ? Math.round(v) : 0));
  return (
    <section aria-label="AI Construction Estimator" className={`est-card est-enter p-5 sm:p-6`}>
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50 text-teal-700"><CalcIcon /></span>
        AI Construction Estimator
      </h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="est-type" className={label}>Project type</label>
          <select id="est-type" data-testid="est-project-type" className={`est-field w-full rounded-xl px-3 py-2.5 text-sm`} value={projectType} onChange={(e) => onType(e.target.value)}>
            {PROJECT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="est-sqft" className={label}>Square footage</label>
          <input
            id="est-sqft"
            type="number"
            min={MIN_SQFT}
            max={MAX_SQFT}
            step={100}
            data-testid="est-sqft"
            className={`est-field w-full rounded-full px-4 py-2.5 text-sm tabular-nums`}
            value={text}
            aria-describedby="est-sqft-hint"
            aria-invalid={invalid || undefined}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (e.target.value.trim() !== "" && Number.isFinite(v) && v >= MIN_SQFT && v <= MAX_SQFT) {
                setDraft({ text: e.target.value, base: Math.round(v) });
                onSqft(Math.round(v));
              } else setText(e.target.value);
            }}
            onBlur={() => setDraft(null)}
          />
          <p id="est-sqft-hint" className="mt-1 text-xs text-muted">{MIN_SQFT.toLocaleString("en-US")} to {MAX_SQFT.toLocaleString("en-US")} sq. ft.</p>
          {invalid && <p id="est-sqft-error" role="alert" className="text-xs font-semibold text-red-700">Enter a value from {MIN_SQFT} to {MAX_SQFT}.</p>}
        </div>
        <fieldset>
          <legend className={label}>Finish quality</legend>
          <div className={`est-seg inline-flex gap-1 rounded-full bg-slate-100 p-1`}>
            {(Object.keys(FINISH_LABELS) as Finish[]).map((f) => (
              <label key={f} className="relative block cursor-pointer rounded-full">
                <input type="radio" className="absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0" name="Finish quality" value={f} checked={finish === f} onChange={() => onFinish(f)} data-testid={`est-finish-${f}`} />
                <span data-selected={finish === f ? "true" : undefined} className={`est-seg-pill block rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${finish === f ? "bg-teal-700 text-white shadow-sm" : "text-ink hover:bg-white"}`}>{FINISH_LABELS[f]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="est-markup-number" className={label}>Profit markup</label>
            <span className="flex items-center gap-1 text-base font-semibold tabular-nums text-ink">
              <input
                id="est-markup-number"
                type="number"
                min={0}
                max={40}
                step={1}
                data-testid="est-markup"
                value={markupPct}
                onChange={(e) => onMarkup(clampM(Number(e.target.value)))}
                className={`est-field w-16 rounded-lg px-2 py-1 text-right text-base`}
              />
              %
            </span>
          </div>
          <input
            type="range"
            aria-label="Profit markup slider"
            min={0}
            max={40}
            step={1}
            value={markupPct}
            data-testid="est-markup-slider"
            className={"est-slider"}
            style={{ "--p": `${(markupPct / 40) * 100}%` } as React.CSSProperties}
            onChange={(e) => onMarkup(clampM(Number(e.target.value)))}
          />
        </div>
      </div>
      {note && (
        <p role="status" className="mt-3 text-xs font-semibold text-amber-800">
          {note}
        </p>
      )}
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#e5e7eb] pt-5">
        {COST_LINES.map((l) => (
          <div key={l}>
            <dt className="text-sm text-muted">{l === "other" ? "Other costs" : LINE_LABELS[l]}</dt>
            <dd className="mt-0.5 text-xl font-semibold tabular-nums text-ink">{formatCurrency(est.lines[l])}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 rounded-2xl bg-gradient-to-br from-teal-50 to-white p-4 ring-1 ring-teal-700/10">
        <p className="text-sm text-muted">Recommended bid price</p>
        <p data-testid="est-bid" className="mt-1 text-4xl font-bold tabular-nums tracking-tight text-ink">{formatCurrency(est.bid)}</p>
        <p className="mt-1 text-sm text-muted">Projected profit: <span data-testid="est-profit" className="font-semibold tabular-nums text-teal-800">{formatCurrency(est.profit)}</span></p>
      </div>
      <p className="mt-3 text-xs text-muted">Functional calculator using illustrative construction rates.</p>
    </section>
  );
}
