"use client";

import { useMemo, useState } from "react";
import { ModuleTemplate } from "@/components/module/ModuleTemplate";
import { PROJECT_TYPES } from "@/data/rates";
import { projectById } from "@/data/projects";
import { quotes } from "@/data/quotes";
import type { CostLine, Finish } from "@/data/types";
import { downloadText } from "@/lib/download";
import { computeEstimate } from "@/lib/estimator";
import { formatCurrency } from "@/lib/format";
import { buildProposal } from "@/lib/proposal";
import { compareQuotes } from "@/lib/quotes";
import { MAX_SQFT, MIN_SQFT } from "./ScopeForm";
import { useDemo } from "@/state/DemoStateProvider";
import type { EstimateState } from "@/state/types";
import { CostChart } from "./CostChart";
import { CostTable } from "./CostTable";
import { MarginCallout } from "./MarginCallout";
import { ProposalPreview } from "./ProposalPreview";
import { QuoteComparison } from "./QuoteComparison";
import { ScopeExtractor } from "./ScopeExtractor";
import { ScopeForm } from "./ScopeForm";


export function EstimationModule() {
  const { state, dispatch } = useDemo();
  const id = state.activeProjectId;
  const project = projectById(id);
  const e = state.projects[id].estimate;
  const [projectType, setProjectType] = useState<string>(PROJECT_TYPES[0]);
  const [note, setNote] = useState("");
  const est = useMemo(() => computeEstimate(e.sqft, e.finish, e.markupPct, e.overrides), [e.sqft, e.finish, e.markupPct, e.overrides]);
  const cmp = useMemo(() => compareQuotes(quotes), []);
  const chosen = cmp.ranked.find((q) => q.id === e.selectedQuoteId) ?? null;
  const patch = (p: Partial<EstimateState>) => dispatch({ type: "EST_PATCH", projectId: id, patch: p });

  const scopeChange = (p: Partial<EstimateState>) => {
    const hadOverrides = Object.keys(e.overrides).length > 0;
    patch({ ...p, overrides: {} });
    setNote(hadOverrides ? "Scope changed: lines recalculated" : "");
  };

  const proposal = buildProposal({ project, projectType, sqft: e.sqft, finish: e.finish, markupPct: e.markupPct }, est, chosen);

  return (
    <ModuleTemplate
      moduleKey="estimation"
      kpis={[
        { key: "cost", value: formatCurrency(est.cost), label: "cost" },
        { key: "markup", value: `${e.markupPct}%`, label: "markup" },
        { key: "bid", value: formatCurrency(est.bid), label: "bid" },
      ]}
      workspace={
        <div className="flex flex-col gap-4">
          <p className="text-xs text-muted">Project {project.id} · {project.name}</p>
          <ScopeForm
            projectType={projectType}
            sqft={e.sqft}
            finish={e.finish}
            markupPct={e.markupPct}
            note={note}
            onType={setProjectType}
            onSqft={(n) => scopeChange({ sqft: n })}
            onFinish={(f: Finish) => scopeChange({ finish: f })}
            onMarkup={(n) => patch({ markupPct: n })}
          />
          <CostTable
            est={est}
            finish={e.finish}
            overrides={e.overrides}
            onOverride={(l: CostLine, v) => patch({ overrides: { ...e.overrides, [l]: v } })}
            onReset={(l: CostLine) => {
              const next = { ...e.overrides };
              delete next[l];
              patch({ overrides: next });
            }}
          />
        </div>
      }
      findings={
        <div className="space-y-2 text-sm">
          <p>{cmp.recommendation}</p>
          <p>Margin on bid: {(est.margin * 100).toFixed(1)}% at {e.markupPct}% markup.</p>
        </div>
      }
      primary={{ label: "Generate proposal", onClick: () => patch({ proposal: e.proposal === "approved" ? "approved" : "draft" }) }}
    >
      <MarginCallout markupPct={e.markupPct} margin={est.margin} />
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <CostChart est={est} />
      </div>
      <QuoteComparison cmp={cmp} selectedId={e.selectedQuoteId} onSelect={(q) => patch({ selectedQuoteId: q })} />
      {e.proposal !== "none" && (
        <ProposalPreview
          proposal={proposal}
          projectId={id}
          approved={e.proposal === "approved"}
          onDownload={() => downloadText(`atlas-${id}-proposal-draft.txt`, proposal.text)}
          onApprove={() => patch({ proposal: "approved" })}
        />
      )}
      <ScopeExtractor
        onApply={(s) => {
          const p: Partial<EstimateState> = {};
          if (s.sqft) p.sqft = Math.min(MAX_SQFT, Math.max(MIN_SQFT, s.sqft));
          if (s.finish) p.finish = s.finish;
          if (s.projectType) setProjectType(s.projectType);
          scopeChange(p);
        }}
      />
    </ModuleTemplate>
  );
}
