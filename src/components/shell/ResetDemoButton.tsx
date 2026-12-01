"use client";

import { useDemo } from "@/state/DemoStateProvider";

export function ResetDemoButton() {
  const { resetDemo, resetMessage } = useDemo();
  return (
    <div className="flex shrink-0 flex-col items-end pt-[1.375rem]">
      <button
        type="button"
        data-testid="reset-demo"
        onClick={resetDemo}
        aria-label="Reset demo"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-teal-700 bg-card px-3 text-sm font-semibold text-teal-800 hover:bg-surface"
      >
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5" />
        </svg>
        <span aria-hidden="true" className="max-sm:hidden">Reset demo</span>
        <span aria-hidden="true" className="sm:hidden">Reset</span>
      </button>
      <span data-testid="reset-status" role="status" aria-live="polite" className="text-xs text-slate-700">
        {resetMessage}
      </span>
    </div>
  );
}
