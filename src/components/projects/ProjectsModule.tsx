"use client";

import { useEffect, useRef } from "react";
import { moduleByKey } from "@/data/modules";
import { NextStepLink } from "@/components/ui/NextStepLink";
import { PrimaryAction } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { portfolioDeadlines } from "@/data/schedule";
import { projectById, projects } from "@/data/projects";
import { siteNoteSeeds, quietSiteNoteFrom } from "@/data/siteNotes";
import { risksForProject } from "@/data/risks";
import { addDays, DEMO_TODAY, daysBetween } from "@/lib/demoDate";
import { downloadText } from "@/lib/download";
import { buildDailyReport, reportToText } from "@/lib/siteReport";
import { select } from "@/lib/demoStore";
import { useDemo } from "@/state/DemoStateProvider";
import type { PmState } from "@/state/types";
import "./pm.css";
import { Card } from "./Card";
import { BarChartIcon, CalendarIcon, MicIcon, SparklesIcon } from "./icons";
import { ScheduleApp } from "./ScheduleApp";
import { DailyReport } from "./DailyReport";
import { PhotoGrid } from "./PhotoGrid";
import { PortfolioTable } from "./PortfolioTable";
import { ProgressList } from "./ProgressList";
import { RiskDetail } from "./RiskDetail";
import { RiskList } from "./RiskList";
import { SiteNoteForm } from "./SiteNoteForm";
import { SubcontractorTable } from "./SubcontractorTable";
import { TaskQueue } from "./TaskQueue";

const FINDING_CLEARED: Record<string, { key: string; text: string }> = {
  "AT-001": { key: "drywall", text: "Drywall is complete; interior finishing is no longer blocked." },
  "AT-002": { key: "windows", text: "Window delivery is complete; protect the Dec 7 framing inspection. Insulation is no longer blocked." },
};

const FINDING: Record<string, string> = {
  "AT-001": "Confirm revised drywall delivery; review finishing dependency.",
  "AT-002": "Confirm revised window delivery; protect the Dec 7 framing inspection and insulation start.",
  "AT-003": "Hold flooring supplier C and confirm subfloor leveling before the Dec 9 install.",
};

export function ProjectsModule() {
  const { state, dispatch, resetMessage } = useDemo();
  const id = state.activeProjectId;
  const project = projectById(id);
  const pm = state.projects[id].pm;
  const patch = (p: Partial<PmState>) => dispatch({ type: "PM_PATCH", projectId: id, patch: p });
  const reportRef = useRef<HTMLDivElement>(null);
  const generated = useRef(false);
  const prevIdRef = useRef(id);

  const reviewedAll = Array.from(new Set(Object.values(state.projects).flatMap((p) => p.pm.reviewedRiskIds)));
  const risks = risksForProject(id);
  const awaiting = risks.filter((r) => !reviewedAll.includes(r.id)).length;
  const deadlines = portfolioDeadlines.filter((d) => {
    const n = daysBetween(DEMO_TODAY, d.date);
    return n >= 0 && n <= 14;
  }).length;

  useEffect(() => {
    if (generated.current && pm.report) {
      reportRef.current?.scrollIntoView({ block: "nearest" });
      generated.current = false;
    }
  }, [pm.report]);

  // If a report is on screen, rebuild it for the newly selected project so stale trades cannot linger.
  useEffect(() => {
    if (prevIdRef.current === id) return;
    const prevId = prevIdRef.current;
    prevIdRef.current = id;
    const wasShowing = state.projects[prevId]?.pm.report != null;
    if (!wasShowing) return;
    const progress = select.effectiveProgress(state, id);
    dispatch({ type: "PM_PATCH", projectId: id, patch: { report: buildDailyReport(pm.siteNote, progress) } });
  }, [id, dispatch, pm.siteNote, state]);

  const report = pm.report;
  const cleared = FINDING_CLEARED[id];
  const finding = cleared && select.effectiveProgress(state, id).find((i) => i.key === cleared.key)?.percent === 100 ? cleared.text : FINDING[id];

  const generate = () => {
    generated.current = true;
    patch({ report: buildDailyReport(pm.siteNote, select.effectiveProgress(state, id)) });
  };

  const label = `${project.id} · ${project.name}`;
  const assign = (assignee: string) => {
    const action = report?.fields.recommendedAction.value;
    const title = action && action !== "Unknown" ? action : "Review today's site report and confirm follow-ups";
    if (pm.tasks.some((t) => t.status === "draft" && t.title === title && t.assignee === assignee)) return;
    const n = pm.tasks.length + 1;
    patch({ tasks: [...pm.tasks, { id: `T-${n}`, title, assignee, due: addDays(DEMO_TODAY, 2), status: "draft" }] });
  };

  const meta = moduleByKey("pm");
  const kpis = [
    { key: "active-jobs", value: projects.length, label: "jobs in portfolio", sub: "", icon: <BarChartIcon width={20} height={20} />, tint: "bg-teal-100 text-teal-800" },
    { key: "risks", value: risks.length, label: "risks", sub: `${awaiting} awaiting review · ${risks.filter((r) => r.projectId === id).length} on ${id}, ${risks.length - risks.filter((r) => r.projectId === id).length} portfolio-wide`, icon: <SparklesIcon width={20} height={20} />, tint: "bg-orange-100 text-orange-800" },
    { key: "deadlines", value: deadlines, label: "deadlines", sub: "", icon: <CalendarIcon width={20} height={20} />, tint: "bg-blue-100 text-blue-800" },
  ];
  return (
    <div className="flex flex-col gap-5">
      <header className="pm-rise">
        <h1 data-testid="module-title" className="text-[26px] font-bold tracking-tight text-slate-900">{meta.title}</h1>
        <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-muted">ATLAS CONSTRUCTION / SAMPLE DATA</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        {kpis.map((k, i) => (
          <div key={k.key} data-testid={`kpi-${k.key}`} style={{ animationDelay: `${i * 60}ms` }} className="pm-card pm-rise flex items-center gap-3 rounded-2xl border border-[#e5e7eb] bg-white px-5 py-3.5 shadow-sm">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${k.tint}`}>{k.icon}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[26px] font-bold leading-none tabular-nums text-slate-900">{k.value}</span>
                <span className="text-base font-semibold text-slate-900">{k.label}</span>
              </div>
              {k.sub && <div className="text-xs text-slate-700">{k.sub}</div>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Workspace" testId="panel-workspace" className="lg:col-span-2"><ProgressList projectId={id} /></Card>
        <Card title="AI findings" testId="panel-findings" live>
          <div className="mb-2"><SimulatedBadge /></div>
          <div className="space-y-2 text-sm text-slate-800">
            <p data-testid="pm-finding">{finding}</p>
            <ul data-testid="pm-finding-risks" className="space-y-1.5">
              {risks.map((r) => (
                <li key={r.id} className="rounded-lg border border-[#e5e7eb] bg-slate-50 px-2.5 py-1.5">
                  <span className="font-semibold text-ink">{r.title}</span> <span className="text-xs text-muted">· {r.projectId} · {r.severity}</span>
                  <p className="text-xs text-slate-700">{r.suggestedAction}</p>
                </li>
              ))}
            </ul>
            {report && report.fields.recommendedAction.value !== "Unknown" && <p>Latest report: {report.fields.recommendedAction.value}</p>}
          </div>
        </Card>
      </div>

      <Card title="Daily Site Reporting Assistant" id="daily-report" icon={<span className="grid h-8 w-8 place-items-center rounded-full bg-teal-50 text-teal-700"><MicIcon width={18} height={18} /></span>}>
        <div className="flex flex-col gap-4">
          <SiteNoteForm
            value={pm.siteNote}
            quietNote={quietSiteNoteFrom(siteNoteSeeds[id] ?? pm.siteNote)}
            onChange={(v) => patch({ siteNote: v, ...(pm.report ? { report: buildDailyReport(v, select.effectiveProgress(state, id)) } : {}) })}
          />
          <PrimaryAction onClick={generate} className="shadow-[0_6px_16px_-8px_rgba(15,118,110,.7)] transition hover:-translate-y-px">Generate daily report</PrimaryAction>
          <div ref={reportRef}>
            <DailyReport
              key={`${id}|${resetMessage ?? ""}`}
              report={report}
              projectLabel={label}
              onDownload={() => report && downloadText(`atlas-${id}-daily-report-${DEMO_TODAY}.txt`, reportToText(report, id, project.name))}
            />
          </div>
        </div>
      </Card>

      <ScheduleApp />

      <Card title="Portfolio"><PortfolioTable activeId={id} /></Card>
      <Card title="Subcontractor assignments"><SubcontractorTable projectId={id} /></Card>
      <Card title="Site photos" id="site-photos"><PhotoGrid /></Card>
      <Card title="AI alerts and risks" id="alerts">
        <div className="grid gap-3 lg:grid-cols-2">
          <RiskList
            risks={risks}
            projectId={id}
            reviewed={reviewedAll}
            inspectedId={pm.inspectedRiskId}
            onInspect={(rid) => patch({ inspectedRiskId: pm.inspectedRiskId === rid ? null : rid })}
            onReview={(rid) => patch({ reviewedRiskIds: [...pm.reviewedRiskIds, rid] })}
          />
          <RiskDetail risk={risks.find((r) => r.id === pm.inspectedRiskId) ?? null} />
        </div>
      </Card>
      <Card title="Task queue" id="task-queue">
        <TaskQueue
          projectId={id}
          tasks={pm.tasks}
          dueDate={addDays(DEMO_TODAY, 2)}
          onAssign={assign}
          onApprove={(tid) => patch({ tasks: pm.tasks.map((t) => (t.id === tid ? { ...t, status: "assigned" } : t)) })}
        />
      </Card>

      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5e7eb] bg-white px-5 py-3 shadow-sm">
        <p data-testid="agent-workflow" className="text-sm text-muted"><span className="font-semibold text-slate-900">Agent workflow:</span> {meta.workflow}</p>
        <NextStepLink href={meta.nextStep.href} label={meta.nextStep.label} />
      </footer>
    </div>
  );
}
