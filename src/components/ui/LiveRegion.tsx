import type { ReactNode } from "react";

export function LiveRegion({ children, testId, className = "" }: { children?: ReactNode; testId?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" data-testid={testId} className={className}>
      {children}
    </div>
  );
}
