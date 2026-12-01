"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/ui/Field";
import { RangeField } from "@/components/ui/RangeField";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { FINISH_LABELS, PROJECT_TYPES } from "@/data/rates";
import type { Finish } from "@/data/types";

export const MIN_SQFT = 500;
export const MAX_SQFT = 50000;

export function ScopeForm({
  projectType,
  sqft,
  finish,
  markupPct,
  note,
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
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="est-type" label="Project type">
        <select id="est-type" data-testid="est-project-type" className={inputClass} value={projectType} onChange={(e) => onType(e.target.value)}>
          {PROJECT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field id="est-sqft" label="Square footage" hint={`${MIN_SQFT.toLocaleString("en-US")} to ${MAX_SQFT.toLocaleString("en-US")} sq. ft.`} error={invalid ? `Enter a value from ${MIN_SQFT} to ${MAX_SQFT}.` : undefined}>
        <input
          id="est-sqft"
          type="number"
          min={MIN_SQFT}
          max={MAX_SQFT}
          step={100}
          data-testid="est-sqft"
          className={inputClass}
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
      </Field>
      <SegmentedControl<Finish>
        legend="Finish quality"
        value={finish}
        onChange={onFinish}
        testIdPrefix="est-finish"
        options={(Object.keys(FINISH_LABELS) as Finish[]).map((f) => ({ value: f, label: FINISH_LABELS[f] }))}
      />
      <RangeField id="est-markup" label="Profit markup" unit="%" value={markupPct} min={0} max={40} onChange={onMarkup} testId="est-markup" />
      {note && (
        <p role="status" className="text-xs font-semibold text-amber-800 sm:col-span-2">
          {note}
        </p>
      )}
    </div>
  );
}
