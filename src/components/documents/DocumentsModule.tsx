"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ModuleTemplate } from "@/components/module/ModuleTemplate";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { agreementText, AGREEMENT_TITLE } from "@/data/agreement";
import { buildRiskRegister, extractFindings, findMissingFacts, parseAgreement, recommendedActions, clauseDomId } from "@/lib/contract";
import { answerQuestion } from "@/lib/contractQa";
import { buildObligations } from "@/lib/obligations";
import { useDemo } from "@/state/DemoStateProvider";
import { AnalysisPanel } from "./AnalysisPanel";
import { ContractQa } from "./ContractQa";
import { DocumentViewer } from "./DocumentViewer";
import { LegalDisclaimer } from "./LegalDisclaimer";
import { MissingFacts } from "./MissingFacts";
import { NoticeDraft } from "./NoticeDraft";
import { ObligationCalendar } from "./ObligationCalendar";
import { RiskRegister } from "./RiskRegister";
import { SourcePicker } from "./SourcePicker";

const NOT_FOUND_KPI = "Not found";

export function DocumentsModule() {
  const { state, dispatch } = useDemo();
  const docs = state.global.docs;
  const patch = (p: Partial<typeof docs>) => dispatch({ type: "DOCS_PATCH", patch: p });
  const text = docs.source === "upload" && docs.uploadText ? docs.uploadText : agreementText;
  const title = docs.source === "upload" && docs.uploadName ? docs.uploadName : AGREEMENT_TITLE;
  const parsed = useMemo(() => parseAgreement(text), [text]);
  const findings = useMemo(() => extractFindings(parsed.clauses), [parsed]);
  const [stage, setStage] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const by = (id: string) => findings.find((f) => f.id === id);
  const comp = by("F-COMPLETION");
  const ld = by("F-LD");
  const chg = by("F-CHANGE");
  const sectionOf = (id: string | undefined) => (id ? `Section ${id.split(".")[0]}` : "Section ?");

  const analyze = () => {
    timers.current.forEach(clearTimeout);
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      patch({ analyzed: true });
      return;
    }
    setStage(0);
    timers.current = [
      setTimeout(() => setStage(1), 170),
      setTimeout(() => setStage(2), 340),
      setTimeout(() => {
        setStage(null);
        patch({ analyzed: true });
      }, 500),
    ];
  };

  const [focusClause, setFocusClause] = useState<{ id: string; n: number } | null>(null);
  useEffect(() => {
    if (!focusClause) return;
    const el = document.getElementById(clauseDomId(focusClause.id));
    if (el) {
      el.focus();
      el.scrollIntoView({ block: "center" });
    }
  }, [focusClause]);

  const showSource = (clauseId: string) => {
    patch({ activeClauseId: clauseId });
    setFocusClause((f) => ({ id: clauseId, n: (f?.n ?? 0) + 1 }));
  };

  const ask = (q: string) => patch({ qa: [...docs.qa, { question: q, answer: answerQuestion(q, parsed.clauses) }] });
  const rows = [
    { f: comp, label: comp ? `Completion within ${comp.value.split(" ")[0]} days` : "Completion: not found in the agreement" },
    { f: ld, label: ld ? "Potential delay damages" : "Delay damages: not found in the agreement" },
    { f: chg, label: chg ? "Written change notice" : "Change notice: not found in the agreement" },
  ];

  return (
    <ModuleTemplate
      moduleKey="documents"
      kpis={[
        { key: "completion", value: comp ? `${comp.value.split(" ")[0]} days` : NOT_FOUND_KPI, label: "completion" },
        { key: "damages", value: ld ? ld.value : NOT_FOUND_KPI, label: "delay damages", tone: ld ? "red" : "teal" },
        { key: "notice", value: chg ? `${chg.value.split(" ")[0]}-day notice` : NOT_FOUND_KPI, label: "change notice" },
      ]}
      workspace={
        <div className="flex flex-col gap-3">
          {state.activeProjectId !== "AT-001" && (
            <p role="note" className="rounded-lg border border-sky-700 bg-sky-50 px-3 py-2 text-sm text-sky-900">Only sample agreement on file is for AT-001.</p>
          )}
          <SourcePicker
            source={docs.source}
            uploadName={docs.uploadName}
            onSample={() => (docs.source === "sample" ? undefined : patch({ source: "sample", uploadName: undefined, uploadText: undefined, analyzed: false, activeClauseId: null, qa: [], notice: { status: "none" } }))}
            onUpload={(name, t) => patch({ source: "upload", uploadName: name, uploadText: t, analyzed: false, activeClauseId: null, qa: [], notice: { status: "none" } })}
          />
          <ul className="divide-y divide-border text-sm">
            {rows.map((r) => (
              <li key={r.label} className="py-2">{r.f ? `${sectionOf(r.f.clauseId)} | ${r.label}` : r.label}</li>
            ))}
          </ul>
        </div>
      }
      findings={<p className="text-sm">Review delay exposure and create draft notice reminder.</p>}
      primary={{ label: "Analyze agreement", onClick: analyze, disabled: stage !== null }}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={`Document · ${title}`}>
          <DocumentViewer parsed={parsed} title={title} activeClauseId={docs.activeClauseId} />
        </Panel>
        <Panel title="Analysis">
          <AnalysisPanel analyzed={docs.analyzed} stage={stage} findings={findings} actions={recommendedActions(findings)} onSource={showSource} />
        </Panel>
      </div>
      <Panel title="Risk register">
        {docs.analyzed ? <RiskRegister rows={buildRiskRegister(findings)} /> : <EmptyState testId="risk-register-empty" title="Run the analysis to build the risk register" />}
      </Panel>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Missing facts flagged">
          {docs.analyzed ? <MissingFacts facts={findMissingFacts(parsed)} /> : <EmptyState title="Run the analysis to flag missing facts" />}
        </Panel>
        <Panel title="Obligation calendar">
          {docs.analyzed ? <ObligationCalendar items={buildObligations(parsed.clauses)} /> : <EmptyState title="Run the analysis to build the calendar" />}
        </Panel>
      </div>
      <Panel title="Contract Q&A">
        <ContractQa history={docs.qa} onAsk={ask} />
      </Panel>
      <Panel title="Draft notice reminder">
        <NoticeDraft
          status={docs.notice.status}
          available={!!chg}
          onDraft={() => patch({ notice: { status: "draft" } })}
          onApprove={() => patch({ notice: { status: "approved" } })}
          onDiscard={() => patch({ notice: { status: "discarded" } })}
        />
      </Panel>
      <LegalDisclaimer />
    </ModuleTemplate>
  );
}
