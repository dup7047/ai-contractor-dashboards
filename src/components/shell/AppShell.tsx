"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DemoBanner } from "./DemoBanner";
import { MobileNav } from "./MobileNav";
import { ShowcaseTopBar } from "./ShowcaseTopBar";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { ResetToast } from "./ResetToast";

const MODULE_ROUTES = [
  "/ai-solutions/business-development",
  "/ai-solutions/estimation",
  "/ai-solutions/project-management",
  "/ai-solutions/document-intelligence",
  "/ai-solutions/executive-assistant",
];

export function isModuleRoute(pathname: string | null | undefined): boolean {
  const p = (pathname ?? "/").replace(/\/+$/, "") || "/";
  return MODULE_ROUTES.includes(p);
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const module = isModuleRoute(pathname);
  const path = (pathname ?? "/").replace(/\/+$/, "") || "/";
  const landing = path === "/";
  return (
    <>
      {module ? (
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
      ) : (
        <div data-testid="app-shell" className="min-h-screen">
          <ShowcaseTopBar back={!landing} landingLinks={landing} />
          {path === "/ai-solutions" && (
            <div className="mx-auto max-w-[1280px] px-4 pt-3 lg:px-8">
              <TopBar />
            </div>
          )}
          <div className={landing ? "px-4 lg:px-8" : "mx-auto max-w-[1280px] px-4 lg:px-8"}>
            <DemoBanner />
          </div>
          <main id="main" tabIndex={-1} className={landing ? "outline-none" : "mx-auto max-w-[1280px] px-4 pb-10 pt-3 lg:px-8 outline-none"}>
            {children}
          </main>
        </div>
      )}
      <ResetToast />
    </>
  );
}
