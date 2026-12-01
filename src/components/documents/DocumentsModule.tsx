"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ModuleTemplate } from "@/components/module/ModuleTemplate";
import { EmptyState } from "@/components/ui/EmptyState";
import { agreementText, AGREEMENT_TITLE } from "@/data/agreement";
import { buildRiskRegister, extractFindings, findMissingFacts, parseAgreement, recommendedActions, clauseDomId } from "@/lib/contract";
import { answerQuestion } from "@/lib/contractQa";
import { buildObligations } from "@/lib/obligations";
import { useDemo } from "@/state/DemoStateProvider";
import { AnalysisPanel } from "./AnalysisPanel";
import { ContractQa } from "./ContractQa";
import { DocumentViewer } from "./DocumentViewer";
import { InsightsPanel } from "./InsightsPanel";
import { clauseMarks, countTints } from "./insights";
import { ChatIcon, FileIcon, ListIcon, ShieldIcon } from "./icons";
import { LegalDisclaimer } from "./LegalDisclaimer";
import { NoticeDraft } from "./NoticeDraft";
import { ObligationCalendar } from "./ObligationCalendar";
import { RiskRegister } from "./RiskRegister";
import { SourcePicker } from "./SourcePicker";

const NOT_FOUND_KPI = "Not found";

const TABS = [
  { id: "doc-pane", label: "Document", icon: <FileIcon /> },
  { id: "doc-analysis", label: "Summary", icon: <ListIcon /> },
  { id: "doc-review", label: "Contract Review", icon: <ShieldIcon /> },
  { id: "doc-qa", label: "Q&A", icon: <ChatIcon /> },
];
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

function Card({ title, id, className = "", actions, children }: { title: string; id?: string; className?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className={`min-w-0 scroll-mt-4 rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,.05),0_8px_24px_rgba(16,24,40,.06)] ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function DocumentsModule() {
  const { state, dispatch } = useDemo();
  const docs = state.global.docs;
  const patch = (p: Partial<typeof docs>) => dispatch({ type: "DOCS_PATCH", patch: p });
  const text = docs.source === "upload" && docs.uploadText ? docs.uploadText : agreementText;
  const title = docs.source === "upload" && docs.uploadName ? docs.uploadName : AGREEMENT_TITLE;
  const parsed = useMemo(() => parseAgreement(text), [text]);
  const findings = useMemo(() => extractFindings(parsed.clauses), [parsed]);
  const marks = useMemo(() => clauseMarks(findings), [findings]);
  const counts = docs.analyzed ? countTints(marks, parsed.clauses) : null;
  const excerpt = useMemo(() => {
    const pick = parsed.sections.filter((x) => x.n === 8 || x.n === 12);
    return pick.length ? pick : parsed.sections.slice(0, 2);
  }, [parsed]);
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
          <ul className="divide-y divide-[#e5e7eb] text-sm">
            {rows.map((r) => (
              <li key={r.label} className="py-2">{r.f ? `${sectionOf(r.f.clauseId)} | ${r.label}` : r.label}</li>
            ))}
          </ul>
        </div>
      }
      findings={<p className="text-sm">Review delay exposure and create draft notice reminder.</p>}
      primary={{ label: "Analyze agreement", onClick: analyze, disabled: stage !== null }}
    >
      <div className="grid items-start gap-4 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_320px]">
        <Card title="Documents" className="lg:row-span-1">
          <SourcePicker
            source={docs.source}
            uploadName={docs.uploadName}
            uploadText={docs.uploadText}
            onSample={() => (docs.source === "sample" ? undefined : patch({ source: "sample", uploadName: undefined, uploadText: undefined, analyzed: false, activeClauseId: null, qa: [], notice: { status: "none" } }))}
            onUpload={(name, t) => patch({ source: "upload", uploadName: name, uploadText: t, analyzed: false, activeClauseId: null, qa: [], notice: { status: "none" } })}
          />
        </Card>
        <section id="doc-pane" aria-label="Document viewer" className="min-w-0 scroll-mt-4 rounded-2xl border border-[#e5e7eb] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,.05),0_8px_24px_rgba(16,24,40,.06)]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <nav aria-label="Document sections" className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {TABS.map((t) => (
                <button key={t.label} type="button" aria-current={t.id === "doc-pane" ? "true" : undefined} onClick={() => jump(t.id)} className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${t.id === "doc-pane" ? "bg-white text-ink shadow-sm" : "text-slate-700 hover:bg-white/70"}`}>
                  {t.icon}{t.label}
                </button>
              ))}
            </nav>
            <p data-testid="doc-highlights" className="flex items-center gap-2 text-[11px] font-semibold text-slate-700">
              <span className="text-[10px] font-bold uppercase tracking-wider">Highlights</span>
              <span className="tabular-nums"><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-red-600" />{counts ? counts.high : "–"} high</span>
              <span className="tabular-nums"><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-orange-500" />{counts ? counts.med : "–"} med</span>
              <span className="tabular-nums"><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-yellow-500" />{counts ? counts.low : "–"} low</span>
            </p>
          </div>
          <DocumentViewer parsed={parsed} title={title} activeClauseId={docs.activeClauseId} marks={docs.analyzed ? marks : null} />
        </section>
        <Card title="Insights" id="doc-insights" className="lg:col-span-2 xl:col-span-1" actions={<span className="rounded-full border border-teal-700 bg-teal-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-teal-800">SIMULATED</span>}>
          <InsightsPanel analyzed={docs.analyzed} findings={findings} counts={counts ?? { high: 0, med: 0, low: 0 }} facts={findMissingFacts(parsed)} onSource={showSource} />
        </Card>
      </div>
      <section id="doc-analysis" className="scroll-mt-4 rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,.05),0_8px_24px_rgba(16,24,40,.06)] sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e5e7eb] bg-slate-50 text-ink"><FileIcon size={20} /></span>
          <div>
            <h2 className="text-lg font-bold text-ink">{title}</h2>
            <p className="text-sm text-slate-700">Simulated document analysis</p>
          </div>
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div aria-label="Agreement excerpt" role="group" className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-wide text-ink">Construction Agreement</p>
            {excerpt.map((sec) => (
              <div key={sec.n} className="mt-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-ink">Section {sec.n} — {sec.title}</p>
                {sec.clauses.slice(0, 2).map((c) => <p key={c.id} className="mt-1 text-sm text-ink">{c.text}</p>)}
              </div>
            ))}
          </div>
          <div className="min-w-0">
            <h3 className="mb-3 text-lg font-bold text-ink">AI Analysis</h3>
            <AnalysisPanel analyzed={docs.analyzed} stage={stage} findings={findings} actions={recommendedActions(findings)} onSource={showSource} />
          </div>
        </div>
      </section>
      <Card title="Risk register" id="doc-review">
        {docs.analyzed ? <RiskRegister rows={buildRiskRegister(findings)} /> : <EmptyState testId="risk-register-empty" title="Run the analysis to build the risk register" />}
      </Card>
      <Card title="Obligation calendar">
        {docs.analyzed ? <ObligationCalendar items={buildObligations(parsed.clauses)} /> : <EmptyState title="Run the analysis to build the calendar" />}
      </Card>
      <Card title="Contract Q&A" id="doc-qa">
        <ContractQa history={docs.qa} onAsk={ask} />
      </Card>
      <Card title="Draft notice reminder">
        <NoticeDraft
          status={docs.notice.status}
          available={!!chg}
          onDraft={() => patch({ notice: { status: "draft" } })}
          onApprove={() => patch({ notice: { status: "approved" } })}
          onDiscard={() => patch({ notice: { status: "discarded" } })}
        />
      </Card>
      <LegalDisclaimer />
    </ModuleTemplate>
  );
}
