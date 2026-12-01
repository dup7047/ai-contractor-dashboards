"use client";

import { useState } from "react";
import { SolidButton, SecondaryButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
import { inputClass } from "@/components/ui/Field";
import { subcontractorsByProject } from "@/data/subcontractors";
import type { Task } from "@/data/types";
import { formatDate } from "@/lib/demoDate";

const LABEL = { open: "Open", draft: "Draft, awaiting approval", assigned: "Assigned (demo)" } as const;

export function TaskQueue({ projectId, tasks, dueDate, onAssign, onApprove }: { projectId: "AT-001" | "AT-002" | "AT-003"; tasks: Task[]; dueDate: string; onAssign: (assignee: string) => void; onApprove: (id: string) => void }) {
  const subcontractors = subcontractorsByProject[projectId];
  const [assignee, setAssignee] = useState("Project manager");
  return (
    <div data-testid="task-queue" className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {tasks.map((t) => (
          <li key={t.id} data-testid={`task-${t.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e5e7eb] bg-white p-3 text-sm shadow-sm transition hover:shadow-md">
            <div>
              <p className="font-semibold text-ink">{t.title}</p>
              <p className="text-xs text-muted">{t.assignee} · due {formatDate(t.due)}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusPill tone={t.status === "assigned" ? "ok" : t.status === "draft" ? "warn" : "neutral"}>{LABEL[t.status]}</StatusPill>
              {t.status === "draft" && <SolidButton data-testid={`task-approve-${t.id}`} onClick={() => onApprove(t.id)}>Approve</SolidButton>}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="followup-assignee" className="text-xs font-semibold text-ink">Assignee</label>
          <select id="followup-assignee" data-testid="followup-assignee" className={inputClass} value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option>Project manager</option>
            {subcontractors.map((s) => <option key={s.id}>{s.company}</option>)}
          </select>
        </div>
        <SecondaryButton data-testid="followup-assign" onClick={() => onAssign(assignee)}>Assign draft follow-up</SecondaryButton>
        <span className="text-xs text-muted">Due {formatDate(dueDate)} · stays a draft until approved</span>
      </div>
    </div>
  );
}
