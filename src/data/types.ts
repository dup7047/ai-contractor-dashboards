export type ProjectId = "AT-001" | "AT-002" | "AT-003";
export type Finish = "standard" | "premium" | "luxury";
export type CostLine = "materials" | "labor" | "subcontractors" | "other";
export type OppStage = "discovery" | "qualification" | "proposal" | "approval";
export type OppType =
  | "Commercial office"
  | "Residential"
  | "Hospitality"
  | "Retail"
  | "Healthcare"
  | "Education"
  | "Industrial";

export interface FitFactors {
  sector: number; // /40
  location: number; // /25
  size: number; // /20
  timeline: number; // /15
}

export interface Customer {
  org: string;
  contact: string;
  role: string;
  email: string;
  phone: string;
}

export interface Opportunity {
  id: string;
  title: string;
  type: OppType;
  region: string;
  neighborhood: string;
  value: number;
  fitScore: number;
  fitFactors: FitFactors;
  rationale: string[];
  deadline: string; // ISO
  stage: OppStage;
  customer: Customer;
  linkedProjectId?: ProjectId;
}

export interface Project {
  id: string;
  name: string;
  location: string;
  sqft: number;
  phase: string;
  percentComplete: number;
  nextDeadline: string;
  nextDeadlineLabel: string;
  client: string;
  risk: "None" | "Medium" | "High";
  selectable: boolean;
}

export interface ProgressItem {
  key: string;
  label: string;
  percent: number;
  note: string;
  tone: "ok" | "warn" | "neutral";
}

export interface GanttTask {
  id: string;
  name: string;
  start: string;
  end: string;
  dependsOn?: string;
  delayedDays?: number;
  /** Row group in the Gantt; falls back to the AT-001 grouping by id. */
  group?: string;
}

export interface PortfolioDeadline {
  id: string;
  projectId: string;
  label: string;
  date: string;
}

export interface Risk {
  id: string;
  projectId: string;
  title: string;
  severity: "high" | "medium" | "low";
  evidence: string[];
  affectedTasks: string[];
  suggestedAction: string;
}

export interface Subcontractor {
  id: string;
  trade: string;
  company: string;
  crew: number;
  tasks: string;
  status: string;
}

export interface Photo {
  id: number;
  caption: string;
  date: string;
  scene: "demolition" | "electrical" | "plumbing" | "drywall";
}

export interface Task {
  id: string;
  title: string;
  assignee: string;
  due: string;
  status: "open" | "draft" | "assigned";
}

export interface CallTurn {
  speaker: "AI" | "Caller";
  offset: string; // mm:ss
  text: string;
}

export interface CallRecord {
  id: string;
  date: string;
  caller: string;
  summary: string;
  outcome: string;
  duration: string;
  transcript: CallTurn[];
}

export interface Lead {
  id: string;
  caller: string;
  scope: string;
  location: string;
  timeline: string;
  budget: string;
  contact: string;
  nextStep: string;
  source: "seed" | "simulated-call";
}

export interface Slot {
  id: string;
  date: string;
  time: string;
  label: string;
  busy: boolean;
}

export interface FollowUp {
  id: string;
  title: string;
  message: string;
  status: "draft" | "approved";
}

export interface ModuleMeta {
  key: "bd" | "estimation" | "pm" | "documents" | "assistant" | "roi";
  name: string;
  navKey: string;
  navLabel: string;
  tagline: string;
  route: string;
  title: string;
  problem: string;
  workflow: string;
  nextStep: { label: string; href: string };
}
