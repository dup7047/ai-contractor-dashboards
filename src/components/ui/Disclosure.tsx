import type { ReactNode } from "react";

export function Disclosure({ summary, children, testId }: { summary: string; children: ReactNode; testId?: string }) {
  return (
    <details data-testid={testId} className="rounded-lg border border-border bg-card px-3 py-2">
      <summary className="cursor-pointer text-sm font-semibold text-teal-700">{summary}</summary>
      <div className="mt-2 text-sm">{children}</div>
    </details>
  );
}
