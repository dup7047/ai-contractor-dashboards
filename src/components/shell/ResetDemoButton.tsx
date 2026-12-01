"use client";

import { useDemo } from "@/state/DemoStateProvider";

export function ResetDemoButton() {
  const { resetDemo, resetMessage } = useDemo();
  return (
    <div className="flex items-center gap-3">
      <span data-testid="reset-status" role="status" aria-live="polite" className="text-xs text-muted">
        {resetMessage}
      </span>
      <button
        type="button"
        data-testid="reset-demo"
        onClick={resetDemo}
        className="rounded-lg border border-teal-700 bg-card px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-surface"
      >
        Reset demo
      </button>
    </div>
  );
}
