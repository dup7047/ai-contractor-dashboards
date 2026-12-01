"use client";

import { useState, type ReactNode } from "react";
import { DemoBanner } from "./DemoBanner";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div data-testid="app-shell" className="min-h-screen lg:pl-56">
      <MobileNav open={open} onToggle={() => setOpen((o) => !o)} onClose={() => setOpen(false)} />
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="mx-auto max-w-[1280px] px-4 pb-10 pt-4 lg:px-8 lg:pt-6">
        <TopBar />
        <DemoBanner />
        <main id="main" tabIndex={-1} className="mt-4 outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
