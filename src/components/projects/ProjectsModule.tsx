"use client";

import { useEffect, useRef } from "react";
import { ModuleTemplate } from "@/components/module/ModuleTemplate";
import { Panel } from "@/components/ui/Panel";
import { portfolioDeadlines } from "@/data/schedule";
import { projectById, projects } from "@/data/projects";
import { risks } from "@/data/risks";
import { addDays, DEMO_TODAY, daysBetween } from "@/lib/demoDate";
import { downloadText } from "@/lib/download";
import { parseSiteNote, reportToText } from "@/lib/siteReport";
import { useDemo } from "@/state/DemoStateProvider";
import type { PmState } from "@/state/types";
import { DailyReport } from "./DailyReport";
import { Gantt } from "./Gantt";
import { PhotoGrid } from "./PhotoGrid";
import { PortfolioTable } from "./PortfolioTable";
import { ProgressList } from "./ProgressList";
import { RiskDetail } from "./RiskDetail";
import { RiskList } from "./RiskList";
import { SiteNoteForm } from "./SiteNoteForm";
import { SubcontractorTable } from "./SubcontractorTable";
import { TaskQueue } from "./TaskQueue";

export function ProjectsModule() {
  const { state, dispatch } = useDemo();
  const id = state.activeProjectId;
  const project = projectById(id);
  const pm = state.projects[id].pm;
  const patch = (p: Partial<PmState>) => dispatch({ type: "PM_PATCH", projectId: id, patch: p });
  const reportRef = useRef<HTMLDivElement>(null);
  const generated = useRef(false);

  const reviewedAll = Array.from(new Set(Object.values(state.projects).flatMap((p) => p.pm.reviewedRiskIds)));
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

  const generate = () => {
    generated.current = true;
    patch({ report: parseSiteNote(pm.siteNote) });
  };
  const label = `${project.id} · ${project.name}`;
  const assign = (assignee: string) => {
    const action = pm.report?.fields.recommendedAction.value;
    const title = action && action !== "Unknown" ? action : "Review today's site report and confirm follow-ups";
    const n = pm.tasks.length + 1;
    patch({ tasks: [...pm.tasks, { id: `T-${n}`, title, assignee, due: addDays(DEMO_TODAY, 2), status: "draft" }] });
  };

  return (
    <ModuleTemplate
      moduleKey="pm"
      kpis={[
        { key: "active-jobs", value: projects.length, label: "active jobs" },
        { key: "risks", value: risks.length, label: "risks", sub: `${awaiting} awaiting review` },
        { key: "deadlines", value: deadlines, label: "deadlines", sub: "within 14 days" },
      ]}
      workspaceTitle="Workspace"
      workspace={<ProgressList projectId={id} />}
      findings={
        <div className="space-y-2 text-sm">
          <p>Confirm revised drywall delivery; review finishing dependency.</p>
          {pm.report && pm.report.fields.recommendedAction.value !== "Unknown" && <p>Latest report: {pm.report.fields.recommendedAction.value}</p>}
        </div>
      }
      primary={{ label: "Generate daily report", onClick: generate }}
    >
      <Panel title="Portfolio" headingLevel="h2">
        <PortfolioTable activeId={id} />
      </Panel>
      <Panel title={`Schedule · ${label}`}>
        <Gantt projectId={id} />
      </Panel>
      <Panel title="Subcontractor assignments">
        <SubcontractorTable />
      </Panel>
      <Panel title="Site photos">
        <PhotoGrid />
      </Panel>
      <Panel title="Daily Site Reporting Assistant">
        <div className="flex flex-col gap-4">
          <SiteNoteForm value={pm.siteNote} onChange={(v) => patch({ siteNote: v })} />
          <div ref={reportRef}>
            <DailyReport
              report={pm.report}
              projectLabel={label}
              onDownload={() => pm.report && downloadText(`atlas-${id}-daily-report-${DEMO_TODAY}.txt`, reportToText(pm.report, id, project.name))}
            />
          </div>
        </div>
      </Panel>
      <Panel title="AI alerts and risks">
        <div className="grid gap-3 lg:grid-cols-2">
          <RiskList
            risks={risks}
            reviewed={reviewedAll}
            inspectedId={pm.inspectedRiskId}
            onInspect={(rid) => patch({ inspectedRiskId: pm.inspectedRiskId === rid ? null : rid })}
            onReview={(rid) => patch({ reviewedRiskIds: [...pm.reviewedRiskIds, rid] })}
          />
          <RiskDetail risk={risks.find((r) => r.id === pm.inspectedRiskId) ?? null} />
        </div>
      </Panel>
      <Panel title="Task queue">
        <TaskQueue
          tasks={pm.tasks}
          dueDate={addDays(DEMO_TODAY, 2)}
          onAssign={assign}
          onApprove={(tid) => patch({ tasks: pm.tasks.map((t) => (t.id === tid ? { ...t, status: "assigned" } : t)) })}
        />
      </Panel>
    </ModuleTemplate>
  );
}
