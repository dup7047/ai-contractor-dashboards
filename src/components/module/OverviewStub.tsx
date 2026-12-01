"use client";

import Link from "next/link";
import { modules } from "@/data/modules";
import { useDemo } from "@/state/DemoStateProvider";
import { launchMetrics } from "@/state/selectors";

const TILE_KEY: Record<string, string> = { bd: "bd", estimation: "estimation", pm: "pm", documents: "documents", assistant: "assistant", roi: "roi" };

export function OverviewStub() {
  const { state } = useDemo();
  const metrics = launchMetrics(state);
  return (
    <section data-testid="hero-command-center" className="on-dark rounded-2xl bg-navy-900 p-6 text-white">
      <p className="text-xs font-semibold tracking-wide text-teal-200">ATLAS CONSTRUCTION / DEMO MODE</p>
      <h1 data-testid="module-title" className="mt-1 text-3xl font-bold">Construction AI Command Center</h1>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <div key={m.key} data-testid={`launch-tile-${TILE_KEY[m.key]}`} className="rounded-xl bg-navy-700 p-4">
            <h2 className="font-bold">{m.name}</h2>
            <p className="text-sm text-slate-200">{m.tagline}</p>
            <p data-testid={`launch-metric-${TILE_KEY[m.key]}`} className="mt-2 text-lg font-semibold text-teal-200">{metrics[m.key]}</p>
            <Link href={m.route} className="mt-2 inline-block text-sm font-semibold underline">Launch application →</Link>
          </div>
        ))}
      </div>
    </section>
  );
}
