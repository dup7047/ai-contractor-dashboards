export function ProgressBar({ label, percent, note, tone = "neutral", testId }: { label: string; percent: number; note: string; tone?: "ok" | "warn" | "neutral"; testId?: string }) {
  const fill = tone === "warn" ? "bg-orange-500" : "bg-teal-700";
  return (
    <div data-testid={testId} className="py-1.5">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className={tone === "warn" ? "font-semibold text-orange-700" : "text-muted"}>{note}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}% · ${note}`}
        className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200"
      >
        <div className={`h-full ${fill}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
