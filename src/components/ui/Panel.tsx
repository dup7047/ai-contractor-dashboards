import type { ReactNode } from "react";

export function Panel({
  title,
  testId,
  children,
  live,
  headingLevel: H = "h2",
  className = "",
  actions,
  titleClassName = "text-teal-700",
}: {
  title: string;
  testId?: string;
  children: ReactNode;
  live?: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
  actions?: ReactNode;
  titleClassName?: string;
}) {
  return (
    <section
      data-testid={testId}
      aria-live={live ? "polite" : undefined}
      className={`min-w-0 rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5 ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <H className={`text-sm font-bold tracking-tight ${titleClassName}`}>{title}</H>
        {actions}
      </div>
      {children}
    </section>
  );
}
