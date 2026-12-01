"use client";

import { useDemo } from "@/state/DemoStateProvider";

export function ResetDemoButton() {
  const { resetDemo, resetMessage } = useDemo();
  return (
    <div className="relative flex shrink-0 items-center">
      <button
        type="button"
        data-testid="reset-demo"
        aria-label="Reset demo"
        onClick={resetDemo}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-card px-3 text-sm font-semibold text-teal-800 shadow-sm transition-colors hover:border-teal-700 hover:bg-surface motion-reduce:transition-none max-sm:w-10 max-sm:px-0"
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5" />
        </svg>
        <span className="max-sm:hidden">Reset demo</span>
      </button>
      <span data-testid="reset-status" role="status" aria-live="polite" className="absolute right-0 top-full z-10 mt-1 w-max max-w-[12rem] text-right text-xs text-slate-700 empty:hidden">
        {resetMessage}
      </span>
    </div>
  );
}
