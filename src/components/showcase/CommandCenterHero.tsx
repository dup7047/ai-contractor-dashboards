"use client";

import { modules } from "@/data/modules";
import { useDemo } from "@/state/DemoStateProvider";
import { launchMetrics } from "@/state/selectors";
import { LaunchTile, type TileStyle } from "./LaunchTile";

const STYLES: Record<string, TileStyle> = {
  bd: { icon: "target", iconClass: "text-teal-600", metricClass: "text-teal-700", subtitle: "Find new construction contracts" },
  estimation: { icon: "calculator", iconClass: "text-blue-500", metricClass: "text-blue-700", subtitle: "Protect profit margins" },
  pm: { icon: "hardhat", iconClass: "text-orange-500", metricClass: "text-amber-800", subtitle: "Monitor construction activities" },
  documents: { icon: "shield", iconClass: "text-purple-500", metricClass: "text-purple-700", subtitle: "Protect your business" },
  assistant: { icon: "headset", iconClass: "text-emerald-500", metricClass: "text-emerald-800", subtitle: "Automate communications" },
  roi: { icon: "chart", iconClass: "text-blue-500", metricClass: "text-blue-700", subtitle: "Measure your business performance" },
};

export function CommandCenterHero() {
  const { state } = useDemo();
  const metrics = launchMetrics(state);
  return (
    <section data-testid="hero-command-center" aria-labelledby="hero-title">
      <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-slate-600">ATLAS CONSTRUCTION / DEMO MODE</p>
      <h1 id="hero-title" data-testid="module-title" className="mt-1 text-2xl font-bold text-ink sm:text-3xl">Construction AI Command Center</h1>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {modules.map((m) => (
          <LaunchTile key={m.key} id={m.key} name={m.key === "roi" ? "Business Analytics" : m.name} metric={metrics[m.key]} href={m.route} style={STYLES[m.key]} />
        ))}
      </div>
    </section>
  );
}
