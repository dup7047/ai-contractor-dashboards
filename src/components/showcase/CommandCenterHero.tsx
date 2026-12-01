"use client";

import { modules } from "@/data/modules";
import { useDemo } from "@/state/DemoStateProvider";
import { launchMetrics } from "@/state/selectors";
import { LaunchTile } from "./LaunchTile";

export function CommandCenterHero() {
  const { state } = useDemo();
  const metrics = launchMetrics(state);
  return (
    <section data-testid="hero-command-center" aria-labelledby="hero-title" className="on-dark rounded-2xl bg-navy-900 p-6 text-white">
      <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-teal-200">ATLAS CONSTRUCTION / DEMO MODE</p>
      <h1 id="hero-title" data-testid="module-title" className="mt-1 text-3xl font-bold">Construction AI Command Center</h1>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <LaunchTile key={m.key} id={m.key} name={m.name} tagline={m.tagline} metric={metrics[m.key]} href={m.route} />
        ))}
      </div>
    </section>
  );
}
