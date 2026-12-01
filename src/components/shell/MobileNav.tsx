"use client";

import { useEffect, useRef } from "react";

export function MobileNav({ open, onToggle, onClose }: { open: boolean; onToggle: () => void; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) btn.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <header className="on-dark flex items-center justify-between bg-navy-900 px-4 py-3 text-white lg:hidden">
      <span className="text-base font-bold">Construction AI</span>
      <button
        ref={btn}
        type="button"
        data-testid="mobile-nav-toggle"
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        onClick={onToggle}
        className="rounded-md border border-white/40 px-3 py-1.5 text-sm font-semibold"
      >
        Menu
      </button>
    </header>
  );
}
