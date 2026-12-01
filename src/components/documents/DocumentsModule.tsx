"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { moduleByKey } from "@/data/modules";
import { NextStepLink } from "@/components/ui/NextStepLink";
import { PrimaryAction } from "@/components/ui/PrimaryAction";
import { EmptyState } from "@/components/ui/EmptyState";
import { agreementsByProject } from "@/data/agreement";
import { buildRiskRegister, extractFindings, findMissingFacts, parseAgreement, recommendedActions, clauseDomId } from "@/lib/contract";
import { answerQuestion } from "@/lib/contractQa";
import { buildObligations } from "@/lib/obligations";
import { useDemo } from "@/state/DemoStateProvider";
import { activeDocs } from "@/state/selectors";
import { AnalysisPanel } from "./AnalysisPanel";
import { ContractQa } from "./ContractQa";
import { DocumentViewer } from "./DocumentViewer";
import { InsightsPanel } from "./InsightsPanel";
import { clauseMarks, countTints } from "./insights";
import { AlertIcon, BellIcon, ChatIcon, ClockIcon, FileIcon, ListIcon, ShieldIcon } from "./icons";
import { MissingFacts } from "./MissingFacts";
import { LegalDisclaimer } from "./LegalDisclaimer";
import { NoticeDraft } from "./NoticeDraft";
import { ObligationCalendar } from "./ObligationCalendar";
import { RfiDraft } from "./RfiDraft";
import { RiskRegister } from "./RiskRegister";
import { SourcePicker } from "./SourcePicker";

const NOT_FOUND_KPI = "Not found";

const TABS = [
  { id: "doc-pane", label: "Document", icon: <FileIcon /> },
  { id: "doc-analysis", label: "Summary", icon: <ListIcon /> },
  { id: "doc-review", label: "Contract Review", icon: <ShieldIcon /> },
  { id: "doc-qa", label: "Q&A", icon: <ChatIcon /> },
];
const jumpTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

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
  const { state, dispatch, resetMessage } = useDemo();
  const docs = activeDocs(state);
  const agreement = agreementsByProject[state.activeProjectId];
  const patch = (p: Partial<typeof docs>) => dispatch({ type: "DOCS_PATCH", patch: p });
  const text = docs.source === "upload" && docs.uploadText ? docs.uploadText : agreement.text;
  const title = docs.source === "upload" && docs.uploadName ? docs.uploadName : agreement.title;
  const parsed = useMemo(() => parseAgreement(text), [text]);
  const findings = useMemo(() => extractFindings(parsed.clauses), [parsed]);
  const marks = useMemo(() => clauseMarks(findings), [findings]);
  const counts = useMemo(() => countTints(marks, parsed.clauses), [marks, parsed]);
  const facts = useMemo(() => findMissingFacts(parsed), [parsed]);
  const meta = moduleByKey("documents");
  const excerpt = useMemo(() => {
    const pick = parsed.sections.filter((x) => x.n === 8 || x.n === 12);
    return pick.length ? pick : parsed.sections.slice(0, 2);
  }, [parsed]);
  const signedSum = parsed.clauses.find((c) => /Contract Sum is/i.test(c.text))?.text.match(/\$[\d,]+/)?.[0] ?? "Not found";
  const analyzed = docs.analyzed || docs.source === "sample";
  const rfiExhibit = facts.map((f) => /^(Exhibit [A-Z])\b/.exec(f)?.[1]).find(Boolean) ?? null;
  const [tab, setTab] = useState("doc-pane");
  const [stage, setStage] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const by = (id: string) => findings.find((f) => f.id === id);
  const comp = by("F-COMPLETION");
  const ld = by("F-LD");
  const chg = by("F-CHANGE");
  const sectionOf = (id: string | undefined) => (id ? `Section ${id.split(".")[0]}` : "Section ?");

  const [reanalyzeMsg, setReanalyzeMsg] = useState<string | null>(null);
  const [reanalyzeFlash, setReanalyzeFlash] = useState(false);
  useEffect(() => {
    setReanalyzeMsg(null);
    setReanalyzeFlash(false);
  }, [state.activeProjectId, resetMessage]);


  const analyze = () => {
    timers.current.forEach(clearTimeout);
    // Set the story flag immediately so a quick navigation still counts as a completed review.
    // The stage animation is cosmetic; results are already visible for the sample agreement.
    if (analyzed) {
      const n = buildRiskRegister(findings).length;
      setReanalyzeMsg(`Re-analyzed · ${n} risks`);
      setReanalyzeFlash(true);
      window.setTimeout(() => setReanalyzeFlash(false), 1800);
    }
    patch({ analyzed: true });
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStage(null);
      return;
    }
    setStage(0);
    timers.current = [
      setTimeout(() => setStage(1), 170),
      setTimeout(() => setStage(2), 340),
      setTimeout(() => setStage(null), 500),
    ];
  };

  const defaultNoticeDays = parseInt(chg?.value ?? "", 10) || 5;
  // Edits are keyed to project + clause default + reset count, so a switch or Reset always falls back to the clause value.
  const noticeKey = `${state.activeProjectId}|${defaultNoticeDays}|${resetMessage ?? ""}`;
  const [noticeEdit, setNoticeEdit] = useState<{ key: string; days: number } | null>(null);
  const noticeDays = noticeEdit && noticeEdit.key === noticeKey ? noticeEdit.days : defaultNoticeDays;
  useEffect(() => { setNoticeEdit(null); }, [noticeKey]);
  const setNoticeDays = (n: number) => setNoticeEdit({ key: noticeKey, days: n });
  const jump = (id: string) => { setTab(id); jumpTo(id); };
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

  const kpis = [
    { key: "completion", value: comp ? `${comp.value.split(" ")[0]} days` : NOT_FOUND_KPI, label: "Completion", icon: <ClockIcon />, red: false },
    { key: "damages", value: ld ? ld.value : NOT_FOUND_KPI, label: "Delay damages", icon: <AlertIcon />, red: !!ld },
    { key: "notice", value: chg ? `${chg.value.split(" ")[0]}-day notice` : NOT_FOUND_KPI, label: "Change notice", icon: <BellIcon />, red: false },
  ];

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 data-testid="module-title" className="text-2xl font-bold text-ink">{meta.title}</h1>
        <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-muted">ATLAS CONSTRUCTION / SAMPLE DATA</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        {kpis.map((k) => (
          <div key={k.key} data-testid={`kpi-${k.key}`} className="doc-lift flex items-center gap-3 rounded-2xl border border-[#e5e7eb] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,.05),0_8px_24px_rgba(16,24,40,.06)]">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${k.red ? "bg-red-50 text-red-700" : "bg-teal-50 text-teal-700"}`}>{k.icon}</span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-700">{k.label}</div>
              <div className={`text-xl font-bold tabular-nums ${k.red ? "text-red-700" : "text-ink"}`}>{k.value}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <PrimaryAction onClick={analyze} disabled={stage !== null} className="!w-auto self-start !px-5 !py-2.5 !text-sm">Analyze agreement</PrimaryAction>
        {reanalyzeMsg && (
          <p
            data-testid="docs-reanalyze-status"
            role="status"
            className={`text-sm font-semibold text-teal-800 transition ${reanalyzeFlash ? "rounded-md bg-teal-100 px-2.5 py-1 ring-2 ring-teal-300" : ""}`}
          >
            {reanalyzeMsg}
          </p>
        )}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_320px]">
        <Card title="Documents" className="lg:row-span-1">
          <SourcePicker
            source={docs.source}
            sampleName={agreement.title}
            sampleText={agreement.text}
            uploadName={docs.uploadName}
            uploadText={docs.uploadText}
            onSample={() => (docs.source === "sample" ? undefined : patch({ source: "sample", uploadName: undefined, uploadText: undefined, analyzed: false, activeClauseId: null, qa: [], notice: { status: "none" } }))}
            onUpload={(name, t) => patch({ source: "upload", uploadName: name, uploadText: t, analyzed: false, activeClauseId: null, qa: [], notice: { status: "none" } })}
          />
          <div data-testid="panel-workspace" className="mt-4 border-t border-[#e5e7eb] pt-3">
            <h3 className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">Key terms</h3>
            <p data-testid="docs-project-note" className="mb-2 text-xs font-semibold text-slate-700">Agreement on file for {state.activeProjectId}</p>
            <p data-testid="signed-contract-sum" className="mb-2 text-xs text-ink"><span className="font-semibold">Signed contract sum:</span> {signedSum} <span className="text-slate-600">(per §4.1 of the agreement; estimate bids may differ)</span></p>
            <ul className="divide-y divide-[#e5e7eb] text-xs text-ink">
              {rows.map((r) => (
                <li key={r.label} className="py-1.5">{r.f ? `${sectionOf(r.f.clauseId)} | ${r.label}` : r.label}</li>
              ))}
            </ul>
          </div>
        </Card>
        <section id="doc-pane" aria-label="Document viewer" className="min-w-0 scroll-mt-4 rounded-2xl border border-[#e5e7eb] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,.05),0_8px_24px_rgba(16,24,40,.06)]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <nav aria-label="Document sections" className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {TABS.map((t) => (
                <button key={t.label} type="button" data-testid={`doc-tab-${t.id}`} aria-current={t.id === tab ? "true" : undefined} onClick={() => jump(t.id)} className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${t.id === tab ? "bg-white text-ink shadow-sm" : "text-slate-700 hover:bg-white/70"}`}>
                  {t.icon}{t.label}
                </button>
              ))}
            </nav>
            <p data-testid="doc-highlights" className="flex items-center gap-2 text-[11px] font-semibold text-slate-700">
              <span className="text-[10px] font-bold uppercase tracking-wider">Highlights</span>
              <span className="tabular-nums"><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-red-600" />{counts.high} high</span>
              <span className="tabular-nums"><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-orange-500" />{counts.med} med</span>
              <span className="tabular-nums"><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-yellow-500" />{counts.low} low</span>
            </p>
          </div>
          <DocumentViewer parsed={parsed} title={title} activeClauseId={docs.activeClauseId} marks={marks} />
        </section>
        <Card title="Insights" id="doc-insights" className="lg:col-span-2 xl:col-span-1" >
          <div data-testid="panel-findings" className="mb-3 rounded-xl border border-teal-700/30 bg-teal-50 p-3 text-xs text-ink"><p>Review delay exposure and create draft notice reminder.</p></div>
          <InsightsPanel findings={findings} counts={counts} facts={facts} onSource={showSource} />
        </Card>
      </div>
      <section id="doc-analysis" className="scroll-mt-4 rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,.05),0_8px_24px_rgba(16,24,40,.06)] sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e5e7eb] bg-slate-50 text-ink"><FileIcon size={20} /></span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-ink [overflow-wrap:anywhere]">{title}</h2>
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
            <AnalysisPanel analyzed={analyzed} stage={stage} findings={findings} actions={recommendedActions(findings)} onSource={showSource} />
          </div>
        </div>
      </section>
      <Card title="Risk register" id="doc-review">
        {analyzed ? <RiskRegister rows={buildRiskRegister(findings)} /> : <EmptyState testId="risk-register-empty" title="Run the analysis to build the risk register" />}
      </Card>
      <Card title="Obligation calendar">
        {analyzed ? <ObligationCalendar items={buildObligations(parsed.clauses)} /> : <EmptyState title="Run the analysis to build the calendar" />}
      </Card>
      {analyzed && <Card title="Missing facts"><MissingFacts facts={facts} /></Card>}
      <Card title="Contract Q&A" id="doc-qa">
        <ContractQa history={docs.qa} onAsk={ask} />
      </Card>
      <Card title="Draft notice reminder">
        <NoticeDraft
          status={docs.notice.status}
          available={!!chg}
          days={noticeDays}
          contractDays={defaultNoticeDays}
          onDays={setNoticeDays}
          onDraft={() => patch({ notice: { ...docs.notice, status: "draft", days: noticeDays } })}
          onApprove={() => patch({ notice: { status: "approved" } })}
          onDiscard={() => patch({ notice: { status: "discarded" } })}
        />
      </Card>
      <Card title="Draft RFI">
        <RfiDraft key={text} exhibit={rfiExhibit} facts={facts} owner={parsed.clauses[0]?.text.match(/and ([^,]+?) \(fictional\)/)?.[1] ?? "the Owner"} />
      </Card>
      <LegalDisclaimer />
      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-card">
        <p data-testid="agent-workflow" className="text-sm text-muted"><span className="font-semibold text-ink">Agent workflow:</span> {meta.workflow}</p>
        <NextStepLink href={meta.nextStep.href} label={meta.nextStep.label} />
      </footer>
    </div>
  );
}
