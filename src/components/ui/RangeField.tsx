export function RangeField({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  testId,
  unit,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  testId?: string;
  unit?: string;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : 0));
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={`${id}-number`} className="text-xs font-semibold text-ink">
        {label}
        {unit ? ` (${unit})` : ""}
      </label>
      <div className="flex items-center gap-3">
        <input
          type="range"
          aria-label={`${label} slider`}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          data-testid={testId ? `${testId}-slider` : undefined}
          className="w-full accent-teal-700"
        />
        <input
          id={`${id}-number`}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          data-testid={testId}
          className="w-20 rounded-lg border border-slate-400 bg-card px-2 py-1.5 text-sm"
        />
      </div>
    </div>
  );
}
