import type { ReactNode } from "react";

export function Panel({
  title,
  testId,
  children,
  live,
  headingLevel: H = "h2",
  className = "",
  actions,
}: {
  title: string;
  testId?: string;
  children: ReactNode;
  live?: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section
      data-testid={testId}
      aria-live={live ? "polite" : undefined}
      className={`min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <H className="text-sm font-bold text-teal-700">{title}</H>
        {actions}
      </div>
      {children}
    </section>
  );
}
