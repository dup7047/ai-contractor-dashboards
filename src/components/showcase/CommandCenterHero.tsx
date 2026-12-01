"use client";

import { modules } from "@/data/modules";
import { select } from "@/lib/demoStore";
import { useDemo } from "@/state/DemoStateProvider";
import { activeProjectLabel, launchMetrics } from "@/state/selectors";
import { LaunchTile, type TileStyle } from "./LaunchTile";

const STYLES: Record<string, TileStyle> = {
  bd: { icon: "target", iconClass: "text-teal-600", tintClass: "bg-teal-50", metricClass: "text-teal-700", subtitle: "Find new construction contracts" },
  estimation: { icon: "calculator", iconClass: "text-blue-500", tintClass: "bg-blue-50", metricClass: "text-blue-700", subtitle: "Build accurate bid prices" },
  pm: { icon: "hardhat", iconClass: "text-orange-500", tintClass: "bg-orange-50", metricClass: "text-amber-800", subtitle: "Monitor construction activities" },
  documents: { icon: "shield", iconClass: "text-purple-500", tintClass: "bg-purple-50", metricClass: "text-purple-700", subtitle: "Protect your business" },
  assistant: { icon: "headset", iconClass: "text-emerald-500", tintClass: "bg-emerald-50", metricClass: "text-emerald-800", subtitle: "Automate communications" },
  roi: { icon: "chart", iconClass: "text-blue-500", tintClass: "bg-blue-50", metricClass: "text-blue-700", subtitle: "Measure your business performance" },
};

export function CommandCenterHero() {
  const { state } = useDemo();
  const metrics = launchMetrics(state);
  const kpis = [
    { label: "AI applications", value: "5" },
    { label: "Projects in portfolio", value: metrics.pm.split(" ")[0] },
    { label: "Active project bid", value: metrics.estimation.split(" ")[0] },
    { label: `Qualified on ${state.activeProjectId}`, value: String(select.projectQualified(state)) },
    { label: `Risks on ${state.activeProjectId}`, value: metrics.documents.split(" · ")[1].split(" ")[0] },
  ];
  return (
    <section className="pt-2 sm:pt-6" data-testid="hero-command-center" aria-labelledby="hero-title">
      <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-slate-600">ATLAS CONSTRUCTION / DEMO MODE</p>
      <h1 id="hero-title" data-testid="module-title" className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-5xl">Construction AI Command Center</h1>
      <p data-testid="hub-active-project" className="mt-2 text-sm font-semibold text-teal-800">{activeProjectLabel(state)}</p>
      <p className="mt-3 max-w-2xl text-base sm:text-lg text-slate-600">Five AI applications and one ROI view, working together on fictional Atlas Construction data.</p>
      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-border bg-card px-5 py-4 shadow-card">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">{k.label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-teal-700">{k.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <LaunchTile key={m.key} id={m.key} name={m.key === "roi" ? "Business Analytics" : m.name} tagline={m.tagline} metric={metrics[m.key]} href={m.route} style={STYLES[m.key]} />
        ))}
      </div>
    </section>
  );
}
