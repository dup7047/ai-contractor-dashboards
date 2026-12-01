"use client";

import Link from "next/link";
import { modules } from "@/data/modules";
import { opportunities } from "@/data/opportunities";
import { projects } from "@/data/projects";
import { risks } from "@/data/risks";
import { asset } from "@/lib/asset";
import { LandingImg } from "./LandingImg";
import { formatCurrency } from "@/lib/format";
import { useDemo } from "@/state/DemoStateProvider";
import { estimateFor, newLeadCount, firmWideQualified } from "@/state/selectors";
import { KICKER, SHOW_ROW, THUMB } from "./rowStyle";
import { ShowcaseCard } from "./ShowcaseCard";

const ROWS = [
  { thumb: "01-bd", kpi: "bd", color: "text-blue-700" },
  { thumb: "02-estimation", kpi: "estimation", color: "text-green-700" },
  { thumb: "03-pm", kpi: "pm", color: "text-amber-700" },
  { thumb: "04-docs", kpi: "documents", color: "text-violet-700" },
  { thumb: "05-assistant", kpi: "assistant", color: "text-teal-700" },
];

export function AiApplications() {
  const { state } = useDemo();
  const pid = state.activeProjectId;
  const est = estimateFor(state, pid);
  const kpis = [
    `Firm-wide: ${opportunities.length} found · ${firmWideQualified(state)} qualified`,
    `${formatCurrency(est.bid)} bid · ${state.projects[pid].estimate.markupPct}% markup`,
    `${projects.length} projects in portfolio`,
    `${risks.length} portfolio risks identified`,
    `${newLeadCount(state)} new customer leads for ${state.activeProjectId}`,
  ];
  return (
    <ShowcaseCard icon="brain" iconClass="bg-emerald-50 text-emerald-700" title="AI Applications" subtitle="Business automation">
      {modules.slice(0, 5).map((m, i) => (
        <li key={m.key}>
          <Link href={m.route} data-testid={`ai-solution-card-0${i + 1}`} className={SHOW_ROW}>
            <LandingImg src={asset(`/images/solutions/${ROWS[i].thumb}.webp`)} alt="" width={120} height={74} decoding="async" data-testid={`solution-thumb-0${i + 1}`} className={`${THUMB} object-top`} />
            <span className="min-w-0 flex-1">
              <span className={`${KICKER} whitespace-nowrap`}>AI SOLUTION 0{i + 1}</span>
              <span className="mt-0.5 block text-[15px] font-semibold text-ink">{m.name}</span>
              <span data-testid={`solution-kpi-${ROWS[i].kpi}`} className={`mt-0.5 block text-[13px] font-semibold ${ROWS[i].color}${ROWS[i].kpi === "bd" ? " whitespace-nowrap" : ""}`}>{kpis[i]}</span>
              <span data-testid={`solution-outcome-0${i + 1}`} className="sr-only">{m.tagline}</span>
            </span>
            <span aria-hidden="true" className="text-lg text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-teal-700 motion-reduce:transition-none">→</span>
          </Link>
        </li>
      ))}
    </ShowcaseCard>
  );
}
