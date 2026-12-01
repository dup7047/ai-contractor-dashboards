"use client";

import Link from "next/link";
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
          <div className="mb-6 flex items-center gap-2.5 px-3 text-lg font-bold tracking-tight">
            <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-teal-800 text-sm font-bold text-white">AI</span>
            <span>Construction AI</span>
          </div>
          <Link
            href="/"
            data-testid="sidebar-back-to-showcase"
            onClick={onClose}
            className="mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-teal-200 hover:bg-white/10 hover:text-white"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
            Back to showcase
          </Link>
          <nav aria-label="Main navigation" className="flex-1">
            <NavLinks onNavigate={onClose} />
          </nav>
          <p className="mx-3 border-t border-white/10 pt-3 text-xs text-slate-300">Simulated AI · fictional data</p>
        </aside>
      </div>
    </>
  );
}
