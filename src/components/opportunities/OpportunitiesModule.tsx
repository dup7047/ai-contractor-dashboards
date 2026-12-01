"use client";

import { useMemo } from "react";
import { ModuleTemplate } from "@/components/module/ModuleTemplate";
import { opportunities } from "@/data/opportunities";
import { formatCompactCurrency } from "@/lib/format";
import { effectiveStage, filterOpportunities, parseOpportunityQuery, rankOpportunities, recommendBid, stageCounts, summarizeOpportunities, EMPTY_FILTERS } from "@/lib/opportunities";
import { useDemo } from "@/state/DemoStateProvider";
import type { OppFilters } from "@/state/types";
import { FilterPanel } from "./FilterPanel";
import { OpportunityCards } from "./OpportunityCards";
import { OpportunityDetail } from "./OpportunityDetail";
import { OpportunityTable } from "./OpportunityTable";
import { OutreachDraft } from "./OutreachDraft";
import { SearchBar } from "./SearchBar";
import { StageStrip } from "./StageStrip";
import { EmptyState } from "@/components/ui/EmptyState";

export function OpportunitiesModule() {
  const { state, dispatch } = useDemo();
  const { bd } = state.global;
  const results = useMemo(() => rankOpportunities(filterOpportunities(opportunities, bd.filters)), [bd.filters]);
  const summary = summarizeOpportunities(results, bd.decisions);
  const selected = opportunities.find((o) => o.id === bd.selectedOppId) ?? opportunities[0];
  const rec = recommendBid(selected);
  const counts = stageCounts(results, bd.decisions);
  const patch = (p: Partial<typeof bd>) => dispatch({ type: "BD_PATCH", patch: p });
  const setFilters = (f: Partial<OppFilters>) => patch({ filters: { ...bd.filters, ...f } });
  const outreach = bd.outreach && bd.outreach.oppId === selected.id ? bd.outreach : null;

  const runSearch = (q: string) => {
    const p = parseOpportunityQuery(q);
    patch({ query: q, filters: { type: p.type, location: p.location, min: p.min, max: p.max, keywords: p.keywords } });
  };
  const select = (id: string) => patch({ selectedOppId: id });

  return (
    <ModuleTemplate
      moduleKey="bd"
      kpis={[
        { key: "qualified", value: summary.qualified, label: "qualified" },
        { key: "discovered", value: summary.discovered, label: "discovered" },
        { key: "pipeline", value: formatCompactCurrency(summary.pipeline), label: "pipeline" },
      ]}
      workspace={
        <div className="flex flex-col gap-4">
          <SearchBar query={bd.query} onChange={(q) => patch({ query: q })} onSearch={runSearch} />
          <FilterPanel filters={bd.filters} onChange={setFilters} onClear={() => patch({ query: "", filters: { ...EMPTY_FILTERS } })} />
          <p data-testid="bd-results-count" aria-live="polite" className="text-sm font-medium">
            Showing {results.length} of {opportunities.length} opportunities
          </p>
          <StageStrip counts={counts} selected={effectiveStage(selected, bd.decisions)} />
          {results.length === 0 ? (
            <EmptyState title="No opportunities match these filters">Try Clear filters or the sample search.</EmptyState>
          ) : (
            <>
              <OpportunityTable rows={results} selectedId={selected.id} decisions={bd.decisions} activeProjectId={state.activeProjectId} onSelect={select} />
              <OpportunityCards rows={results} selectedId={selected.id} decisions={bd.decisions} onSelect={select} />
            </>
          )}
        </div>
      }
      findings={
        <div className="space-y-2 text-sm">
          <p>Recommend Midtown: commercial fit-out experience.</p>
          <p>
            {selected.title}: <strong>{rec.verdict}</strong>. {rec.reasons[rec.reasons.length - 1]}
          </p>
        </div>
      }
      primary={{ label: "Draft outreach", onClick: () => patch({ outreach: { oppId: selected.id, status: "draft" } }) }}
    >
      <OpportunityDetail opp={selected} decision={bd.decisions[selected.id]} onDecide={(d) => dispatch({ type: "BD_DECIDE", oppId: selected.id, decision: d })} />
      {outreach && (
        <OutreachDraft
          opp={selected}
          status={outreach.status}
          onApprove={() => patch({ outreach: { oppId: selected.id, status: "approved" } })}
          onDiscard={() => patch({ outreach: { oppId: selected.id, status: "discarded" } })}
        />
      )}
    </ModuleTemplate>
  );
}
