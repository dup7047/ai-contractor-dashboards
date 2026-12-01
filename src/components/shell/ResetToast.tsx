"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/state/DemoStateProvider";

/** Lives in the persistent shell so a route change cannot re-announce the same reset. */
export function ResetToast() {
  const { resetMessage } = useDemo();
  const [shown, setShown] = useState(false);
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
    <span
      data-testid="reset-status"
      role="status"
      aria-live="polite"
      className={shown ? "fixed bottom-6 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl bg-[#0e3a5c] px-4 py-3 text-sm font-semibold text-white shadow-lg ring-1 ring-black/10" : "sr-only"}
    >
      {shown && <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>}
      <span data-testid="reset-toast">{shown ? resetMessage : ""}</span>
    </span>
  );
}
