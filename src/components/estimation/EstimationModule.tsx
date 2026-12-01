"use client";

import { useMemo, useState } from "react";
import { moduleByKey } from "@/data/modules";
import { NextStepLink } from "@/components/ui/NextStepLink";
import { Panel } from "@/components/ui/Panel";
import { PrimaryAction } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { CalcIcon, ChartIcon, ListIcon } from "./icons";
import "./estimation.css";
import { sampleScopes } from "@/data/sampleScope";
import { FINISH_LABELS } from "@/data/rates";
import { projectById, projectTypeById } from "@/data/projects";
import { quotesByProject, quotePackageByProject } from "@/data/quotes";
import type { CostLine, Finish } from "@/data/types";
import { downloadText } from "@/lib/download";
import { computeEstimate } from "@/lib/estimator";
import { formatCurrency } from "@/lib/format";
import { buildProposal } from "@/lib/proposal";
import { compareQuotes } from "@/lib/quotes";
import { MAX_SQFT, MIN_SQFT } from "./ScopeForm";
import { useDemoStore } from "@/lib/demoStore";
import type { EstimateState } from "@/state/types";
import { CostChart } from "./CostChart";
import { CostTable } from "./CostTable";
import { MarginCallout } from "./MarginCallout";
import { ProposalPreview } from "./ProposalPreview";
import { QuoteComparison } from "./QuoteComparison";
import { ScopeExtractor } from "./ScopeExtractor";
import { ScopeForm } from "./ScopeForm";
import { Stepper } from "./Stepper";


export function EstimationModule() {
  const { state, dispatch, draftEstimate, approveEstimate } = useDemoStore();
  const id = state.activeProjectId;
  const project = projectById(id);
  const e = state.projects[id].estimate;
  const [typeOverride, setTypeOverride] = useState<Record<string, string>>({});
  const projectType = typeOverride[id] ?? projectTypeById[id];
  const setProjectType = (t: string) => setTypeOverride((m) => ({ ...m, [id]: t }));
  const [note, setNote] = useState("");
  const est = useMemo(() => computeEstimate(e.sqft, e.finish, e.markupPct, e.overrides), [e.sqft, e.finish, e.markupPct, e.overrides]);
  const cmp = useMemo(() => compareQuotes(quotesByProject[id]), [id]);
  const chosen = cmp.ranked.find((q) => q.id === e.selectedQuoteId) ?? null;
  const FIGURE_KEYS = ["sqft", "finish", "markupPct", "overrides", "selectedQuoteId"] as const;
  const patch = (p: Partial<EstimateState>) => {
    // An approval only covers the figures it was given on: changing them drops it back to draft.
    const changed = FIGURE_KEYS.some((k) => k in p && JSON.stringify(p[k]) !== JSON.stringify(e[k]));
    dispatch({ type: "EST_PATCH", projectId: id, patch: p });
    if (changed && e.proposal === "approved") draftEstimate(id);
  };

  const scopeChange = (p: Partial<EstimateState>) => {
    const hadOverrides = Object.keys(e.overrides).length > 0;
    patch({ ...p, overrides: {} });
    setNote(hadOverrides ? "Scope changed: lines recalculated" : "");
  };

  const proposal = buildProposal({ project, projectType, sqft: e.sqft, finish: e.finish, markupPct: e.markupPct, packageLabel: quotePackageByProject[id].replace(/ \(.*$/, "") }, est, chosen);

  const meta = moduleByKey("estimation");
  const kpis = [
    { key: "cost", value: formatCurrency(est.cost), label: "Total cost", icon: <CalcIcon />, tint: "bg-blue-100 text-blue-800" },
    { key: "markup", value: `${e.markupPct}%`, label: "Markup", icon: <ListIcon />, tint: "bg-amber-100 text-amber-800" },
    { key: "bid", value: formatCurrency(est.bid), label: "Bid price", icon: <ChartIcon />, tint: "bg-teal-100 text-teal-800" },
  ];
  const mismatched = cmp.ranked.filter((q) => q.scopeMismatch);
  const risks = [
    ...mismatched.map((q) => ({ t: `Supplier ${q.id} excludes ${q.missing.map((m) => m.item.toLowerCase()).join(", ")}`, d: `Adds ${formatCurrency(q.adjustment)}; normalized ${formatCurrency(q.normalized)}.`, tone: "bg-amber-50 border-amber-300" })),
    { t: `Labor is ${formatCurrency(est.lines.labor)}`, d: `${((est.lines.labor / (est.cost || 1)) * 100).toFixed(0)}% of cost; the largest swing line.`, tone: "bg-slate-50 border-slate-200" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 data-testid="module-title" className="text-2xl font-bold text-ink">{meta.title}</h1>
        <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-muted">ATLAS CONSTRUCTION / SAMPLE DATA</p>
      </header>
      <div className="grid grid-cols-3 gap-3 max-sm:gap-2">
        {kpis.map((k) => (
          <div key={k.key} data-testid={`kpi-${k.key}`} className="est-card flex items-center gap-3 p-4 max-sm:flex-col max-sm:items-start max-sm:gap-2 max-sm:p-3">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${k.tint}`}>{k.icon}</span>
            <div className="min-w-0">
              <div className="text-xs font-medium text-muted">{k.label}</div>
              <div className="text-xl font-bold tabular-nums text-ink max-sm:text-base">{k.value}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Workspace" testId="panel-workspace" titleClassName="text-navy-900" className="lg:col-span-2">
        <div className="flex flex-col gap-4">
          <p className="text-xs text-muted">Project {project.id} · {project.name}</p>
          <dl data-testid="est-summary-rows" className="border-t border-border">
            {([["Materials", "materials"], ["Labor", "labor"], ["Subcontractors", "subcontractors"], ["Other", "other"]] as const).map(([k, l]) => (
              <div key={k} data-testid={`est-summary-${k.toLowerCase()}`} className="flex items-center justify-between gap-2 border-b border-border py-1.5 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="font-semibold tabular-nums text-ink">
                  <span className="sr-only">{formatCurrency(est.lines[l])}</span>
                  <Stepper id={`est-summary-${k.toLowerCase()}`} label={`${k} cost`} value={est.lines[l]} step={1000} onChange={(v) => patch({ overrides: { ...e.overrides, [l]: v } })} width="w-28" />
                </dd>
              </div>
            ))}
            <div data-testid="est-summary-markup" className="flex items-center justify-between gap-2 border-b border-border py-1.5 text-sm">
              <dt className="text-muted">Markup %</dt>
              <dd className="font-semibold tabular-nums text-ink">
                <Stepper id="est-summary-markup" label="Markup percent" value={e.markupPct} step={1} max={40} onChange={(v) => patch({ markupPct: v })} width="w-16" />
              </dd>
            </div>
          </dl>
          <CostChart est={est} />
          <ScopeForm
            projectType={projectType}
            sqft={e.sqft}
            finish={e.finish}
            markupPct={e.markupPct}
            note={note}
            est={est}
            onType={setProjectType}
            onSqft={(n) => scopeChange({ sqft: n })}
            onFinish={(f: Finish) => scopeChange({ finish: f })}
            onMarkup={(n) => patch({ markupPct: n })}
          />
        </div>
        </Panel>
        <Panel title="AI findings" testId="panel-findings" live>
          <div className="mb-3"><SimulatedBadge /></div>
          <div className="space-y-3 text-sm">
            <section aria-label="Line-item risks" className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">Line-item risks</h3>
              {risks.map((r) => (
                <div key={r.t} className={`rounded-xl border p-3 ${r.tone}`}>
                  <p className="font-semibold text-ink">{r.t}</p>
                  <p className="text-slate-700">{r.d}</p>
                </div>
              ))}
            </section>
            <section aria-label="Margin" className="rounded-xl border border-teal-700 bg-teal-50 p-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-teal-900">Margin</h3>
              <p className="mt-1 font-semibold text-ink">Margin on bid: {(est.margin * 100).toFixed(1)}% at {e.markupPct}% markup.</p>
              <p className="text-slate-700">Profit {formatCurrency(est.profit)} on a {formatCurrency(est.bid)} bid.</p>
            </section>
            <section aria-label="Recommendations" className="rounded-xl border border-slate-200 bg-white p-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">Recommendations</h3>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-800">
                <li>{cmp.recommendation}</li>
                <li>Review the proposal draft before approval (demo, not sent).</li>
              </ul>
            </section>
          </div>
        </Panel>
      </div>
      <PrimaryAction onClick={() => patch({ proposal: e.proposal === "approved" ? "approved" : "draft" })}>Generate proposal</PrimaryAction>
      <MarginCallout markupPct={e.markupPct} margin={est.margin} />
      {e.proposal === "none" ? (
        <p data-testid="proposal-empty" className="rounded-xl border border-dashed border-border bg-card px-4 py-3 text-sm text-muted">Use “Generate proposal” to draft a proposal from the figures above.</p>
      ) : (
        <ProposalPreview
          proposal={proposal}
          projectId={id}
          approved={e.proposal === "approved"}
          onDownload={() => downloadText(`atlas-${id}-proposal-draft.txt`, proposal.text)}
          onApprove={() => approveEstimate(id)}
        />
      )}
      <CostTable
       est={est}
       finish={e.finish}
       sqft={e.sqft}
       markupPct={e.markupPct}
       overrides={e.overrides}
       onOverride={(l: CostLine, v) => patch({ overrides: { ...e.overrides, [l]: v } })}
       onReset={(l: CostLine) => {
         const next = { ...e.overrides };
         delete next[l];
         patch({ overrides: next });
       }}
     />
      <QuoteComparison cmp={cmp} packageName={quotePackageByProject[id].replace(/\((premium|standard|luxury), /i, `(${FINISH_LABELS[e.finish].toLowerCase()}, `)} selectedId={e.selectedQuoteId} onSelect={(q) => patch({ selectedQuoteId: q })} />
      <ScopeExtractor
        key={id}
        sample={sampleScopes[id]}
        onApply={(s) => {
          const p: Partial<EstimateState> = {};
          if (s.sqft) p.sqft = Math.min(MAX_SQFT, Math.max(MIN_SQFT, s.sqft));
          if (s.finish) p.finish = s.finish;
          if (s.projectType) setProjectType(s.projectType);
          scopeChange(p);
        }}
      />
      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-card">
        <p data-testid="agent-workflow" className="text-sm text-muted"><span className="font-semibold text-ink">Agent workflow:</span> {meta.workflow}</p>
        <NextStepLink href={meta.nextStep.href} label={meta.nextStep.label} />
      </footer>
    </div>
  );
}
