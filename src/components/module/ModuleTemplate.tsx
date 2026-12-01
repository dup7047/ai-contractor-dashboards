import type { ReactNode } from "react";
import { moduleByKey } from "@/data/modules";
import type { ModuleMeta } from "@/data/types";
import { KpiCard } from "@/components/ui/KpiCard";
import { NextStepLink } from "@/components/ui/NextStepLink";
import { Panel } from "@/components/ui/Panel";
import { PrimaryAction } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";

export interface KpiSpec {
  key: string;
  value: ReactNode;
  label: string;
  sub?: string;
  tone?: "teal" | "red";
}

export function ModuleTemplate({
  moduleKey,
  kpis,
  workspace,
  findings,
  primary,
  children,
  workspaceTitle = "Workspace",
  primaryFirst = false,
}: {
  moduleKey: ModuleMeta["key"];
  kpis: KpiSpec[];
  workspace: ReactNode;
  findings: ReactNode;
  primary?: { label: string; onClick?: () => void; disabled?: boolean };
  children?: ReactNode;
  workspaceTitle?: string;
  primaryFirst?: boolean;
}) {
  const meta = moduleByKey(moduleKey);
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
      {primary && primaryFirst && (
        <PrimaryAction onClick={primary.onClick} disabled={primary.disabled}>
          {primary.label}
        </PrimaryAction>
      )}
      <div className="grid gap-3 sm:grid-cols-3 max-sm:gap-2">
        {kpis.map((k) => (
          <KpiCard key={k.key} testId={`kpi-${k.key}`} value={k.value} label={k.label} sub={k.sub} tone={k.tone} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title={workspaceTitle} testId="panel-workspace" titleClassName="text-navy-900" className="lg:col-span-2">
          {workspace}
        </Panel>
        <Panel title="AI findings" testId="panel-findings" live>
          <div className="mb-2">
            <SimulatedBadge />
          </div>
          {findings}
        </Panel>
      </div>
      {primary && !primaryFirst && (
        <PrimaryAction onClick={primary.onClick} disabled={primary.disabled}>
          {primary.label}
        </PrimaryAction>
      )}
      {children}
      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-card">
        <p data-testid="agent-workflow" className="text-sm text-muted">
          <span className="font-semibold text-ink">Agent workflow:</span> {meta.workflow}
        </p>
        <NextStepLink href={meta.nextStep.href} label={meta.nextStep.label} />
      </footer>
    </div>
  );
}
