"use client";

import { useState, type ReactNode } from "react";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import type { Opportunity } from "@/data/types";
import { DEMO_TODAY, daysBetween } from "@/lib/demoDate";
import { formatCompactCurrency } from "@/lib/format";
import type { BidRecommendation } from "@/lib/opportunities";
import { IconActivity, IconCheck, IconClock, IconSpark } from "./Icons";
import { dark } from "./crm";
import "./opportunities.module.css";

function Gauge({ value }: { value: number }) {
  const r = 52;
  const c = Math.PI * r; // half circle length
  const off = c * (1 - value / 100);
  return (
    <svg viewBox="0 0 140 86" className="mx-auto w-full max-w-[220px]" role="img" aria-label={`Fit gauge: ${value} out of 100`}>
      <defs>
        <linearGradient id="bd-gauge" x1="0" x2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <path d="M18 70 A52 52 0 0 1 122 70" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="11" strokeLinecap="round" />
      <path d="M18 70 A52 52 0 0 1 122 70" fill="none" stroke="url(#bd-gauge)" strokeWidth="11" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off} style={{ transition: "stroke-dashoffset .6s ease" }} />
      <text x="70" y="58" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff" className="tabular-nums">{value}<tspan fontSize="11" fill="#cbd5e1" fontWeight="500"> / 100</tspan></text>
      <text x="70" y="78" textAnchor="middle" fontSize="8.5" fill="#cbd5e1">{value >= 85 ? "Strong fit" : value >= 70 ? "Moderate fit" : "Low fit"}</text>
    </svg>
  );
}

const ACTIVITY = [
  { t: "Today", d: "Fit scores refreshed for all discovered opportunities" },
  { t: "Today", d: "Outreach drafts are prepared only, never sent" },
  { t: "Yesterday", d: "Bid deadlines re-checked against the demo calendar" },
  { t: "2 days ago", d: "Customer contacts matched to Atlas past projects" },
];

export function Intelligence({ opp, top, rec, pipeline, qualified, children }: { opp: Opportunity; top?: Opportunity | null; rec: BidRecommendation; pipeline: number; qualified: number; children?: ReactNode }) {
  const [tab, setTab] = useState<"insights" | "activity">("insights");
  const days = daysBetween(DEMO_TODAY, opp.deadline);
  const verdictCls = rec.verdict === "Bid" ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40" : rec.verdict === "Review" ? "bg-amber-500/20 text-amber-200 border-amber-400/40" : "bg-slate-500/25 text-slate-200 border-slate-400/40";
  return (
    <section data-testid="panel-findings" aria-live="polite" className={`${dark.panel} bd-rise flex min-w-0 flex-col gap-3 p-4`} style={{ animationDelay: "120ms" }}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          <span className="grid h-6 w-6 place-items-center rounded-lg bg-sky-500/20 text-sky-300"><IconSpark size={13} /></span>
          Opportunity Intelligence
        </h2>
      </div>
      <div><SimulatedBadgeDark /></div>
      <div role="tablist" aria-label="Intelligence views" className="flex gap-1 rounded-full bg-white/5 p-1 text-xs font-semibold">
        {(["insights", "activity"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            type="button"
            id={`bd-tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`bd-tabpanel-${k}`}
            onClick={() => setTab(k)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 capitalize transition-colors ${tab === k ? "bg-blue-600 text-white shadow" : "text-slate-300 hover:text-white"}`}
          >
            {k === "insights" ? <IconSpark size={12} /> : <IconActivity size={12} />}
            {k}
          </button>
        ))}
      </div>
      {tab === "insights" ? (
        <div id="bd-tabpanel-insights" role="tabpanel" aria-labelledby="bd-tab-insights" className="space-y-2 text-[13px] text-slate-200">
          <p className="rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Top recommendation</span>
            {top ? `Recommend ${top.title} (${top.neighborhood}): ${top.type.toLowerCase()} experience, ${top.fitScore}% fit.` : "No opportunity matches the current filters; clear them to see a recommendation."}
          </p>
          <p className="rounded-xl border border-white/10 bg-white/5 p-3">
            {opp.title}: <strong className={`ml-0.5 inline-block rounded-full border px-2 py-0.5 text-[11px] ${verdictCls}`}>{rec.verdict}</strong> <span className="text-slate-300">{rec.reasons[rec.reasons.length - 1]}</span>
          </p>
          <ul className="space-y-1.5 text-xs text-slate-300">
            <li className="flex gap-2"><span className="mt-0.5 text-emerald-300"><IconCheck size={13} /></span><span data-testid="bd-qualified-worth">{qualified} qualified {qualified === 1 ? "opportunity" : "opportunities"} worth {formatCompactCurrency(pipeline)} in the current view.</span></li>
            <li className="flex gap-2"><span className="mt-0.5 text-sky-300"><IconClock size={13} /></span>Bid due in {days} days; submitting a draft this week keeps estimating on schedule.</li>
          </ul>
        </div>
      ) : (
        <ul id="bd-tabpanel-activity" role="tabpanel" aria-labelledby="bd-tab-activity" className="space-y-2 text-xs text-slate-300">
          {ACTIVITY.map((a) => (
            <li key={a.d} className="flex gap-2.5 rounded-xl border border-white/10 bg-white/5 p-2.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-500/20 text-sky-300"><IconCheck size={11} /></span>
              <span><span className="block font-semibold text-white">{a.t}</span>{a.d}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="rounded-xl border border-white/10 bg-[#0c162b] p-3">
        <h3 className="mb-1 text-xs font-semibold text-slate-200">Fit score · {opp.title}</h3>
        <Gauge value={opp.fitScore} />
      </div>
      {children}
    </section>
  );
}

function SimulatedBadgeDark() {
  return (
    <span className="[&>span]:border-sky-400/40 [&>span]:bg-sky-500/15 [&>span]:text-sky-200">
      <SimulatedBadge />
    </span>
  );
}
