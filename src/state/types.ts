import type { CallRecord, CallTurn, CostLine, Finish, FollowUp, Lead, ProjectId, Task } from "@/data/types";

export type { ProjectId };

export interface OppFilters {
  type: string; // "" = any
  location: string; // "" = any
  min: number | null;
  max: number | null;
  keywords: string[];
}

export interface QaAnswer {
  found: boolean;
  text: string;
  citations: { clauseId: string; quote: string }[];
}

export interface CallSession {
  step: string;
  turns: CallTurn[];
  fields: Record<string, string>;
  done: boolean;
  leadId?: string;
}

export interface ReportField {
  value: string;
  source?: string;
}

export interface SiteReport {
  fields: Record<string, ReportField>;
  additionalNotes: string[];
  /** Trade lines taken from the active project's workspace sliders, in slider order. */
  trades?: { key: string; label: string }[];
}

export interface BdState {
  filters: OppFilters;
  query: string;
  selectedOppId: string;
  decisions: Record<string, "approved" | "rejected">;
  outreach: { oppId: string; status: "draft" | "approved" | "discarded" } | null;
}

export type DocRiskStatus = "accepted" | "flagged" | "open";

export interface DocsState {
  source: "sample" | "upload";
  uploadName?: string;
  uploadText?: string;
  analyzed: boolean;
  activeClauseId: string | null;
  qa: { question: string; answer: QaAnswer }[];
  notice: { status: "none" | "draft" | "approved" | "discarded"; days?: number };
  /** Per-risk status in Doc & Risk. Missing ids are "open". Persist with the project; Reset restores {}. */
  riskStatus: Record<string, DocRiskStatus>;
}

export type EaSettingKey = "greeting" | "draft" | "voicemail" | "sms";

export interface AssistantState {
  call: CallSession | null;
  leads: Lead[];
  calls: CallRecord[];
  bookings: string[];
  followUps: FollowUp[];
  settings: Record<EaSettingKey, boolean>;
}

export interface GlobalState {
  bd: BdState;
}

export interface EstimateState {
  sqft: number;
  finish: Finish;
  markupPct: number;
  overrides: Partial<Record<CostLine, number>>;
  selectedQuoteId: string | null;
  proposal: "none" | "draft" | "approved";
}

export interface PmState {
  siteNote: string;
  report: SiteReport | null;
  reviewedRiskIds: string[];
  inspectedRiskId: string | null;
  tasks: Task[];
  /** Presenter edits: progress percent by progress item key. Absent = seed value. */
  progressEdits?: Record<string, number>;
  /** Presenter edits: delay days by Gantt task id. Absent = seed value. */
  delayEdits?: Record<string, number>;
}

export interface ProjectState {
  estimate: EstimateState;
  pm: PmState;
  docs: DocsState;
  assistant: AssistantState;
}

export interface DemoState {
  activeProjectId: ProjectId;
  global: GlobalState;
  projects: Record<ProjectId, ProjectState>;
}
