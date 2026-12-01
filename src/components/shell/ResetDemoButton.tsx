"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/state/DemoStateProvider";

export function ResetDemoButton() {
  const { resetDemo, resetMessage } = useDemo();
  const [shown, setShown] = useState(false);
  // Show the confirmation as a temporary toast so it is not missed.
  useEffect(() => {
    if (!resetMessage) {
      setShown(false);
      return;
    }
    setShown(true);
    const t = setTimeout(() => setShown(false), 5000);
    return () => clearTimeout(t);
  }, [resetMessage]);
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
      <span
        data-testid="reset-status"
        role="status"
        aria-live="polite"
        className={shown ? "fixed bottom-6 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl bg-[#0e3a5c] px-4 py-3 text-sm font-semibold text-white shadow-lg ring-1 ring-black/10" : "sr-only"}
      >
        {shown && <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>}
        <span data-testid="reset-toast">{shown ? resetMessage : ""}</span>
      </span>
    </div>
  );
}
