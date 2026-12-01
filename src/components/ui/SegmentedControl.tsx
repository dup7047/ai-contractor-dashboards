export function SegmentedControl<T extends string>({
  legend,
  value,
  options,
  onChange,
  testIdPrefix,
}: {
  legend: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  testIdPrefix?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-xs font-semibold text-ink">{legend}</legend>
      <div className="inline-flex overflow-hidden rounded-lg border border-slate-400">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={`cursor-pointer px-3 py-2 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-teal-700 ${
                on ? "bg-teal-700 text-white" : "bg-card text-ink hover:bg-surface"
              }`}
            >
              <input
                type="radio"
                className="sr-only"
                name={legend}
                value={o.value}
                checked={on}
                onChange={() => onChange(o.value)}
                data-testid={testIdPrefix ? `${testIdPrefix}-${o.value}` : undefined}
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
