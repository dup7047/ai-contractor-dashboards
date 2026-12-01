"use client";

/** Inline numeric input with visible -/+ steppers (touch friendly). */
export function Stepper({
  id,
  label,
  value,
  step,
  min = 0,
  max,
  onChange,
  width = "w-24",
}: {
  id: string;
  label: string;
  value: number;
  step: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
  width?: string;
}) {
  const clamp = (v: number) => {
    const n = Number.isFinite(v) ? Math.round(v) : min;
    return Math.min(max ?? Infinity, Math.max(min, n));
  };
  const btn = "grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border bg-white text-base font-bold leading-none text-ink hover:bg-slate-100 disabled:opacity-40";
  return (
    <span className="inline-flex items-center gap-1">
      <button type="button" aria-label={`Decrease ${label}`} data-testid={`${id}-dec`} className={btn} disabled={value <= min} onClick={() => onChange(clamp(value - step))}>−</button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={step}
        aria-label={label}
        data-testid={`${id}-input`}
        value={value}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
        className={`est-field ${width} rounded-md px-2 py-1 text-right text-sm tabular-nums`}
      />
      <button type="button" aria-label={`Increase ${label}`} data-testid={`${id}-inc`} className={btn} disabled={max !== undefined && value >= max} onClick={() => onChange(clamp(value + step))}>+</button>
    </span>
  );
}
