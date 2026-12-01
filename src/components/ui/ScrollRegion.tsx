import type { ReactNode } from "react";

export function ScrollRegion({ label, children, className = "", testId }: { label: string; children: ReactNode; className?: string; testId?: string }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} data-testid={testId} className={`max-w-full overflow-x-auto ${className}`}>
      {children}
    </div>
  );
}
