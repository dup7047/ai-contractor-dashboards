"use client";

import { NavLinks } from "./NavLinks";

/** One nav for both layouts: fixed sidebar on desktop, slide-over drawer (<1024px). */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} aria-hidden="true" data-testid="mobile-nav-backdrop" />}
      <div
        id="mobile-nav-drawer"
        data-testid="mobile-nav-drawer"
        className={`on-dark fixed inset-y-0 left-0 z-40 w-64 transition-transform lg:visible lg:w-56 lg:translate-x-0 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <aside data-testid="sidebar" aria-label="Primary" className="flex h-full flex-col bg-navy-900 px-3 py-5 text-white">
          <div className="mb-6 px-3 text-lg font-bold tracking-tight">Construction AI</div>
          <nav aria-label="Main navigation" className="flex-1">
            <NavLinks onNavigate={onClose} />
          </nav>
          <p className="px-3 text-xs text-slate-300">Simulated AI · fictional data</p>
        </aside>
      </div>
    </>
  );
}
