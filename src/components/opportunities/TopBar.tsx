"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { select } from "@/lib/demoStore";
import { useDemo } from "@/state/DemoStateProvider";
import { IconBell, IconLayers } from "./Icons";

export const TABS = ["Pipeline", "Opportunities", "Companies", "Activities", "Tasks", "Insights"] as const;
export type CrmTab = (typeof TABS)[number];

const RECENT_ACTIVITY = [
  { t: "Today", d: "Fit scores refreshed for all discovered opportunities" },
  { t: "Today", d: "Outreach drafts are prepared only, never sent" },
  { t: "Yesterday", d: "Bid deadlines re-checked against the demo calendar" },
];

const PANEL_MARGIN = 8;
const PANEL_MAX = 328;

function clampPanel(btn: DOMRect): CSSProperties {
  const width = Math.min(PANEL_MAX, Math.max(200, window.innerWidth - PANEL_MARGIN * 2));
  let left = btn.right - width;
  if (left < PANEL_MARGIN) left = PANEL_MARGIN;
  if (left + width > window.innerWidth - PANEL_MARGIN) left = window.innerWidth - PANEL_MARGIN - width;
  let top = btn.bottom + 8;
  const estimated = 360;
  if (top + Math.min(estimated, 160) > window.innerHeight - PANEL_MARGIN) {
    top = Math.max(PANEL_MARGIN, btn.top - 8 - Math.min(estimated, window.innerHeight - PANEL_MARGIN * 2));
  }
  return { position: "fixed", top, left, width, zIndex: 80, maxHeight: `calc(100vh - ${PANEL_MARGIN * 2}px)` };
}

export function TopBar({ search, tab, onTab }: { search: ReactNode; tab: CrmTab; onTab: (t: CrmTab) => void }) {
  const { state } = useDemo();
  const leads = select.leads(state);
  const calls = select.calls(state);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});

  const place = () => {
    const r = btnRef.current?.getBoundingClientRect();
    if (r) setPanelStyle(clampPanel(r));
  };

  useLayoutEffect(() => {
    if (!open) return;
    place();
  }, [open, leads.length]);

  useEffect(() => {
    if (!open) return;
    const onPtr = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onMove = () => place();
    document.addEventListener("pointerdown", onPtr);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("pointerdown", onPtr);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open]);

  const items = leads.length;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-white/10 px-4 py-3">
      <div className="flex items-center gap-2 text-sm font-bold text-white">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-md">
          <IconLayers size={15} />
        </span>
        Atlas CRM
      </div>
      <nav aria-label="CRM sections" className="order-3 flex max-w-full flex-wrap gap-1 py-0.5 lg:order-none">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            data-testid={`crm-tab-${t.toLowerCase()}`}
            aria-current={tab === t ? "page" : undefined}
            onClick={() => onTab(t)}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition-colors ${tab === t ? "bg-blue-600 text-white shadow-[0_4px_12px_-4px_rgba(37,99,235,0.9)]" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}
          >
            {t}
          </button>
        ))}
      </nav>
      <div className="ml-auto flex w-full min-w-0 basis-full items-center gap-3 lg:max-w-xl lg:basis-auto lg:flex-1">
        {search}
        <div ref={wrapRef} className="relative shrink-0">
          <button
            type="button"
            ref={btnRef}
            data-testid="bd-bell"
            aria-label="Notifications"
            aria-expanded={open}
            aria-controls="bd-notifications"
            onClick={() => setOpen((v) => !v)}
            className="relative grid h-8 w-8 place-items-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <IconBell size={17} />
            {items > 0 && (
              <span data-testid="bd-bell-badge" className="absolute -right-1 -top-1 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-red-600 px-0.5 text-[9px] font-bold text-white">
                {items}
              </span>
            )}
          </button>
          {open && (
            <div
              id="bd-notifications"
              data-testid="bd-notifications"
              role="dialog"
              aria-label="Notifications"
              style={panelStyle}
              className="overflow-auto rounded-xl border border-white/10 bg-[#0c162b] p-3 text-slate-200 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.8)]"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Inbound leads</p>
              <ul className="mt-1.5 max-h-48 space-y-1.5 overflow-auto text-sm">
                {leads.length === 0 ? (
                  <li className="text-xs text-slate-400">No inbound leads for this project.</li>
                ) : (
                  leads.map((l) => (
                    <li key={l.id} data-testid={`bd-notification-lead-${l.id}`} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
                      <span className="block font-semibold text-white">{l.caller}</span>
                      <span className="block text-xs text-slate-400">{l.scope} · {l.location}</span>
                    </li>
                  ))
                )}
              </ul>
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-400">Recent activity</p>
              <ul data-testid="bd-notification-activity" className="mt-1.5 space-y-1.5 text-xs text-slate-300">
                {calls.slice(0, 3).map((c) => (
                  <li key={c.id}>{c.summary}</li>
                ))}
                {RECENT_ACTIVITY.map((a) => (
                  <li key={a.d}><span className="font-semibold text-white">{a.t}: </span>{a.d}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <span aria-hidden="true" role="presentation" className="pointer-events-none grid h-8 w-8 shrink-0 cursor-default select-none place-items-center rounded-full bg-gradient-to-br from-teal-400 to-sky-600 text-[11px] font-bold text-white ring-2 ring-white/20">
          AC
        </span>
      </div>
    </div>
  );
}
