import Link from "next/link";

export interface StepItem {
  key: string;
  label: string;
  description: string;
  done: boolean;
  href: string;
}

export function Stepper({ steps, testId }: { steps: StepItem[]; testId?: string }) {
  return (
    <ol data-testid={testId} className="grid gap-2 sm:grid-cols-5">
      {steps.map((s, i) => (
        <li key={s.key} data-testid={`story-step-${s.key}`} className="rounded-lg border border-border bg-card p-3">
          <div className="text-xs font-semibold text-muted">Step {i + 1}</div>
          <Link href={s.href} className="font-semibold text-teal-700 underline">
            {s.label}
          </Link>
          <p className="text-xs text-muted">{s.description}</p>
          <p className={`mt-1 text-xs font-bold ${s.done ? "text-teal-700" : "text-muted"}`}>{s.done ? "✓ Done" : "Not started"}</p>
        </li>
      ))}
    </ol>
  );
}
