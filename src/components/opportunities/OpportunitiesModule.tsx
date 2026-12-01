"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { NextStepLink } from "@/components/ui/NextStepLink";
import { projectById, projectTypeById } from "@/data/projects";
import { moduleByKey } from "@/data/modules";
import { opportunities } from "@/data/opportunities";
import { DEMO_TODAY, daysBetween } from "@/lib/demoDate";
import { formatCompactCurrency } from "@/lib/format";
import { effectiveStage, filterOpportunities, parseOpportunityQuery, rankInsights, rankOpportunities, typeAffinity, recommendBid, summarizeOpportunities, EMPTY_FILTERS } from "@/lib/opportunities";
import { select as demoSelect } from "@/lib/demoStore";
import { inboundToOpportunity } from "@/lib/inboundOpportunity";
import { useDemo } from "@/state/DemoStateProvider";
import type { OppFilters } from "@/state/types";
import { FilterPanel } from "./FilterPanel";
import { Forecast } from "./Forecast";
import { IconPlus } from "./Icons";
import { Intelligence } from "./Intelligence";
import { KpiStrip } from "./KpiStrip";
import { OpportunityCards } from "./OpportunityCards";
import { OpportunityDetail } from "./OpportunityDetail";
import { OpportunityTable } from "./OpportunityTable";
import { OutreachDraft } from "./OutreachDraft";
import { PipelineBoard } from "./PipelineBoard";
import { SearchBar } from "./SearchBar";
import { TopBar, type CrmTab } from "./TopBar";
import { ActivitiesView, CompaniesView, TasksView } from "./CrmViews";
import { dark } from "./crm";
import "./opportunities.module.css";

export function OpportunitiesModule() {
  const { state, dispatch } = useDemo();
  const { bd } = state.global;
  const meta = moduleByKey("bd");
  const project = projectById(state.activeProjectId);
  const inbound = useMemo(
    () => demoSelect.inboundOpportunities(state).map((row) => inboundToOpportunity(row, state.activeProjectId)),
    [state],
  );
  const scoped = useMemo(
    () => [...opportunities.filter((o) => o.linkedProjectId === state.activeProjectId), ...inbound],
    [state.activeProjectId, inbound],
  );
  const inboundCount = inbound.length;
  const results = useMemo(() => rankOpportunities(filterOpportunities(scoped, bd.filters)), [scoped, bd.filters]);
  const summary = summarizeOpportunities(results, bd.decisions);
  const qualifiedRows = results.filter((o) => o.fitScore >= 85 && bd.decisions[o.id] !== "rejected");
  const qualifiedValue = qualifiedRows.reduce((s, o) => s + o.value, 0);
  const rejectedHigh = results.filter((o) => o.fitScore >= 85 && bd.decisions[o.id] === "rejected").length;
  const projectKind = projectTypeById[state.activeProjectId] ?? project.name;
  const top = rankInsights(results, projectKind)[0] ?? null;
  const rankedFallback = results[0] && typeAffinity(projectKind, results[0].type) === 0 && top ? top : results[0];
  const selected = scoped.find((o) => o.id === bd.selectedOppId) ?? rankedFallback ?? top ?? scoped[0] ?? opportunities[0];
  const rec = recommendBid(selected);
  const viewRows = results.length > 0 ? results : scoped;
  const patch = (p: Partial<typeof bd>) => dispatch({ type: "BD_PATCH", patch: p });
  const setFilters = (f: Partial<OppFilters>) => patch({ filters: { ...bd.filters, ...f } });
  const outreach = bd.outreach && bd.outreach.oppId === selected.id ? bd.outreach : null;
  const [tab, setTab] = useState<CrmTab>("Pipeline");
  const [toast, setToast] = useState<string | null>(null);
  const outreachRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (outreach) outreachRef.current?.scrollIntoView({ block: "center", behavior: "auto" });
  }, [outreach?.oppId, outreach?.status]);
  useEffect(() => {
    if (toast) toastRef.current?.scrollIntoView({ block: "center", behavior: "auto" });
  }, [toast]);

  const filterProjectRef = useRef(state.activeProjectId);
  useEffect(() => {
    if (filterProjectRef.current === state.activeProjectId) return;
    filterProjectRef.current = state.activeProjectId;
    dispatch({ type: "BD_PATCH", patch: { query: "", filters: { ...EMPTY_FILTERS } } });
  }, [state.activeProjectId, dispatch]);

  const avgDays =
    results.length === 0
      ? 0
      : Math.round(results.reduce((a, o) => a + daysBetween(DEMO_TODAY, o.deadline), 0) / results.length);

  const runSearch = (q: string) => {
    if (q.trim() === "") {
      stub("Describe what you are looking for, or use Try sample search.");
      return;
    }
    const p = parseOpportunityQuery(q);
    patch({ query: q, filters: { type: p.type, location: p.location, min: p.min, max: p.max, keywords: p.keywords } });
  };
  const select = (id: string) => patch({ selectedOppId: id });
  const stub = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast((cur) => (cur === m ? null : cur)), 3200);
  };

  const pipelineChrome = tab === "Pipeline" || tab === "Opportunities" || tab === "Insights";
  const tabHeading = tab === "Pipeline" ? "Opportunity Pipeline" : tab;

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 data-testid="module-title" className="text-2xl font-bold text-ink">
          {meta.title}
        </h1>
        <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-muted">
          ATLAS CONSTRUCTION / SAMPLE DATA
        </p>
      </header>

      <div className={`bd-surface overflow-hidden rounded-2xl border border-[#1b2c4d] text-slate-200 shadow-[0_24px_60px_-24px_rgba(8,15,35,0.85),0_2px_0_rgba(255,255,255,0.04)_inset]`}>
        <TopBar
          search={<SearchBar projectId={state.activeProjectId} query={bd.query} onChange={(q) => patch({ query: q })} onSearch={runSearch} />}
          tab={tab}
          onTab={setTab}
        />
        <div className="flex min-w-0">
          <div className="min-w-0 flex-1 space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 data-testid="crm-panel-title" className="text-lg font-bold tracking-tight text-white">{tabHeading}</h2>
                {tab === "Pipeline" ? <p className="text-xs text-slate-400">Track deal progress, pipeline health, and bid deadlines.</p> : null}
              </div>
              {pipelineChrome ? <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="primary-action"
                onClick={() => patch({ outreach: { oppId: selected.id, status: "draft" } })}
                className={`${dark.ghost} inline-flex items-center gap-1.5`}
              >
                Draft outreach <span aria-hidden="true">›</span>
              </button>
              <button
                type="button"
                className={`${dark.ghost} inline-flex items-center gap-1.5`}
                onClick={() => stub("Adding an opportunity is simulated in this demo and is not saved.")}
              >
                <IconPlus size={14} /> Add opportunity
              </button>
              </div> : null}
            </div>

            {pipelineChrome ? (
              <>
            <FilterPanel filters={bd.filters} onChange={setFilters} onClear={() => patch({ query: "", filters: { ...EMPTY_FILTERS } })} />

            <KpiStrip
              items={[
                { key: "qualified", value: summary.qualified, label: "qualified", sub: rejectedHigh > 0 ? `fit score 85% or higher, excluding ${rejectedHigh} rejected` : "fit score 85% or higher" },
                { key: "discovered", value: summary.discovered, label: "discovered", sub: "opportunities in the current view" },
                { key: "pipeline", value: formatCompactCurrency(summary.pipeline), label: "pipeline", sub: inboundCount > 0 ? `sum of listed bids, incl. ${inboundCount} inbound from EA for ${state.activeProjectId}` : "sum of listed bids" },
                { key: "cycle", value: results.length ? `${avgDays} days` : "—", label: "avg to bid", sub: "until the bid deadline" },
              ]}
            />

            <p data-testid="bd-results-count" aria-live="polite" className="text-sm font-medium text-slate-300">
              Showing {results.length} of {scoped.length} opportunities linked to {project.id} {project.name}
              {inboundCount > 0 ? <span data-testid="bd-inbound-count"> · {inboundCount} inbound from EA for {state.activeProjectId}</span> : null}
            </p>
              </>
            ) : null}

            {results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 px-4 py-10 text-center">
                <p className="font-semibold text-white">No opportunities match these filters</p>
                <p className="mt-1 text-sm text-slate-400">Try Clear filters or the sample search.</p>
              </div>
            ) : null}
            {results.length === 0 && (tab === "Pipeline" || tab === "Insights") && (
              <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_20rem]">
                <Forecast rows={viewRows} />
                <Intelligence opp={selected} top={null} rec={rec} pipeline={0} qualified={0} projectKind={projectKind} />
              </div>
            )}
            {results.length > 0 && tab === "Pipeline" && (
              <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_20rem]">
                <div role="region" aria-label="Opportunity pipeline board, scrollable" tabIndex={0} className="bd-scroll min-w-0 overflow-x-auto [background:linear-gradient(to_right,transparent_calc(100%-1.25rem),rgba(8,15,30,.55))] bg-right bg-no-repeat">
                  <p className="mb-2 text-[11px] text-slate-400 xl:hidden">Scroll sideways to see the Approval column.</p>
                  <div className="min-w-[44rem]">
                    <PipelineBoard
                      rows={results}
                      decisions={bd.decisions}
                      selectedId={selected.id}
                      selectedStage={effectiveStage(selected, bd.decisions)}
                      onSelect={select}
                    />
                  </div>
                </div>
                <Intelligence opp={selected} top={top} rec={rec} pipeline={qualifiedValue} qualified={summary.qualified} projectKind={projectKind} />
              </div>
            )}
            {results.length > 0 && tab === "Insights" && (
              <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_20rem]">
                <Forecast rows={results} />
                <Intelligence opp={selected} top={top} rec={rec} pipeline={qualifiedValue} qualified={summary.qualified} projectKind={projectKind} />
              </div>
            )}
            {results.length > 0 && tab === "Pipeline" && <Forecast rows={results} />}
            {tab === "Companies" && <CompaniesView rows={viewRows} onSelect={(id) => { select(id); setTab("Opportunities"); }} />}
            {tab === "Activities" && <ActivitiesView rows={viewRows} decisions={bd.decisions} />}
            {tab === "Tasks" && <TasksView rows={viewRows} decisions={bd.decisions} />}
            {results.length > 0 && (tab === "Pipeline" || tab === "Opportunities") && (
              <>
                <OpportunityTable rows={results} selectedId={selected.id} decisions={bd.decisions} activeProjectId={state.activeProjectId} onSelect={select} />
                <OpportunityCards rows={results} selectedId={selected.id} decisions={bd.decisions} onSelect={select} />
              </>
            )}

            {(tab === "Pipeline" || tab === "Opportunities") && <OpportunityDetail opp={selected} decision={bd.decisions[selected.id]} onDecide={(d) => dispatch({ type: "BD_DECIDE", oppId: selected.id, decision: d })} />}
            {outreach && (
              <div ref={outreachRef} data-testid="outreach-anchor" className="scroll-mt-24">
              <OutreachDraft
                opp={selected}
                status={outreach.status}
                onApprove={() => patch({ outreach: { oppId: selected.id, status: "approved" } })}
                onDiscard={() => patch({ outreach: { oppId: selected.id, status: "discarded" } })}
              />
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <p ref={toastRef} data-testid="bd-toast" role="status" aria-live="polite" className="rounded-xl border border-sky-400/30 bg-[#101c34] px-4 py-2 text-sm text-slate-100">
          {toast}
        </p>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <p data-testid="agent-workflow" className="text-sm text-muted">
          <span className="font-semibold text-ink">Agent workflow:</span> {meta.workflow}
        </p>
        <NextStepLink href={meta.nextStep.href} label={meta.nextStep.label} />
      </footer>
    </div>
  );
}
