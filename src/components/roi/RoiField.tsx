"use client";

import { useState } from "react";

/** Count/currency input with slider. Negatives are rejected (clamped to the minimum, with a visible hint), never abs()'d. */
export function RoiField({ id, label, value, min = 0, max, step = 1, unit, testId, onChange }: {
  id: string; label: string; value: number; min?: number; max: number; step?: number; unit?: string; testId: string; onChange: (v: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [hint, setHint] = useState("");
  const clamp = (v: number) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));
  const bump = (d: number) => { setDraft(null); setHint(""); onChange(clamp(Math.round((value + d) * 100) / 100)); };
  const onText = (raw: string) => {
    const n = Number(raw);
    if (raw.trim() === "" ) { setDraft(""); setHint(""); onChange(min); return; }
    if (!Number.isFinite(n)) return;
    if (n < min) { setDraft(null); setHint(`Enter ${min} or more`); onChange(min); return; }
    setHint(n > max ? `Maximum is ${max}` : "");
    setDraft(null);
    onChange(clamp(n));
  };
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={`${id}-number`} className="text-xs font-semibold text-ink">{label}{unit ? ` (${unit})` : ""}</label>
      <div className="flex items-center gap-3">
        <input type="range" aria-label={`${label} slider`} min={min} max={max} step={step} value={value}
          onChange={(e) => { setHint(""); setDraft(null); onChange(clamp(Number(e.target.value))); }}
          data-testid={`${testId}-slider`} className="w-full accent-teal-700" />
        <button type="button" aria-label={`Decrease ${label}`} data-testid={`${testId}-dec`} onClick={() => bump(-step)}
          className="h-9 w-9 shrink-0 rounded-lg border border-slate-400 bg-card text-base font-semibold text-ink max-sm:h-11 max-sm:w-11">−</button>
        <input id={`${id}-number`} type="number" inputMode="numeric" min={min} max={max} step={step}
          value={draft ?? value} data-testid={testId} aria-describedby={hint ? `${id}-hint` : undefined} aria-invalid={hint ? true : undefined}
          onKeyDown={(e) => { if (e.key === "-" || e.key === "+" || e.key === "e" || e.key === "E") { e.preventDefault(); if (e.key === "-") setHint(`Enter ${min} or more`); } }}
          onChange={(e) => onText(e.target.value)}
          className="w-20 rounded-lg border border-slate-400 bg-card px-2 py-1.5 text-sm" />
        <button type="button" aria-label={`Increase ${label}`} data-testid={`${testId}-inc`} onClick={() => bump(step)}
          className="h-9 w-9 shrink-0 rounded-lg border border-slate-400 bg-card text-base font-semibold text-ink max-sm:h-11 max-sm:w-11">+</button>
      </div>
      <p id={`${id}-hint`} data-testid={`${testId}-hint`} role="status" className="min-h-4 text-xs text-red-700">{hint}</p>
    </div>
  );
}
