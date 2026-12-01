"use client";

import { opportunities } from "@/data/opportunities";
import { projects } from "@/data/projects";
import { portfolioDeadlines } from "@/data/schedule";
import { risks } from "@/data/risks";
import { computeRoi } from "@/lib/roi";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { useDemo } from "@/state/DemoStateProvider";
import { estimateFor, followUpsAwaiting, qualifiedCount } from "@/state/selectors";
import { ModuleTemplate, type KpiSpec } from "./ModuleTemplate";
import type { ModuleMeta } from "@/data/types";

/** M1 route stub: template + seed KPIs. Replaced by full modules in later milestones. */
export function ModuleStub({ moduleKey }: { moduleKey: ModuleMeta["key"] }) {
  const { state } = useDemo();
  let kpis: KpiSpec[] = [];
  let workspace: React.ReactNode = null;
  let findings: React.ReactNode = null;
  let action = "Continue";

  switch (moduleKey) {
    case "bd": {
      const top = opportunities.slice(0, 3);
      kpis = [
        { key: "qualified", value: qualifiedCount(state), label: "qualified" },
        { key: "discovered", value: opportunities.length, label: "discovered" },
        { key: "pipeline", value: formatCompactCurrency(opportunities.reduce((s, o) => s + o.value, 0)), label: "pipeline" },
      ];
      workspace = (
        <ul className="divide-y divide-border text-sm">
          {top.map((o) => (
            <li key={o.id} className="py-2">
              {o.title} | {formatCurrency(o.value)} | {o.fitScore}% fit
            </li>
          ))}
        </ul>
      );
      findings = <p>Recommend Midtown: commercial fit-out experience.</p>;
      action = "Draft outreach";
      break;
    }
    case "estimation": {
      const e = estimateFor(state, state.activeProjectId);
      kpis = [
        { key: "cost", value: formatCurrency(e.cost), label: "cost" },
        { key: "markup", value: `${state.projects[state.activeProjectId].estimate.markupPct}%`, label: "markup" },
        { key: "bid", value: formatCurrency(e.bid), label: "bid" },
      ];
      workspace = <p className="text-sm">Scope, cost lines and supplier quotes for {state.activeProjectId}.</p>;
      findings = <p>Supplier C: $17,100 / 3 days; verify equivalent scope.</p>;
      action = "Generate proposal";
      break;
    }
    case "pm": {
      kpis = [
        { key: "active-jobs", value: projects.length, label: "active jobs" },
        { key: "risks", value: risks.length, label: "risks", sub: `${risks.length} awaiting review` },
        { key: "deadlines", value: portfolioDeadlines.length, label: "deadlines" },
      ];
      workspace = <p className="text-sm">Progress, schedule and daily reporting for the active project.</p>;
      findings = <p>Confirm revised drywall delivery; review finishing dependency.</p>;
      action = "Generate daily report";
      break;
    }
    case "documents": {
      kpis = [
        { key: "completion", value: "180 days", label: "completion" },
        { key: "damages", value: "$2,500/day", label: "delay damages" },
        { key: "notice", value: "5-day", label: "change notice" },
      ];
      workspace = (
        <ul className="divide-y divide-border text-sm">
          <li className="py-2">Section 8 | Completion within 180 days</li>
          <li className="py-2">Section 8 | Potential delay damages</li>
          <li className="py-2">Section 12 | Written change notice</li>
        </ul>
      );
      findings = <p>Review delay exposure and create draft notice reminder.</p>;
      action = "Analyze agreement";
      break;
    }
    case "assistant": {
      kpis = [
        { key: "leads", value: state.global.assistant.leads.length, label: "new leads" },
        { key: "calls", value: state.global.assistant.calls.length, label: "sample calls" },
        { key: "followups", value: followUpsAwaiting(state), label: "follow-ups" },
      ];
      workspace = <p className="text-sm">Latest lead: Commercial property manager · 5,000 sq. ft. office · Manhattan · Consultation requested.</p>;
      findings = <p>Capture contact and timing; confirm mock appointment.</p>;
      action = "Start simulated call";
      break;
    }
    case "roi": {
      const r = computeRoi({ staff: 10, hours: 5, rate: 45, fee: 1500 });
      kpis = [
        { key: "hours", value: r.hoursPerYear.toLocaleString("en-US"), label: "hours recovered / year" },
        { key: "value", value: formatCurrency(r.annualValue), label: "annual value" },
        { key: "net", value: formatCurrency(r.annualNet), label: "annual net" },
      ];
      workspace = <p className="text-sm">Staff using AI, hours saved, hourly cost and monthly fee.</p>;
      findings = <p>Estimate excludes setup costs and is not guaranteed cash savings.</p>;
      action = "Calculate ROI";
    }
  }

  return <ModuleTemplate moduleKey={moduleKey} kpis={kpis} workspace={workspace} findings={findings} primary={{ label: action }} />;
}
