export type FeatureLevel = "Live" | "Simulated" | "Future";

export interface FeatureRow {
  key: string;
  feature: string;
  module: string;
  status: FeatureLevel;
  how: string;
}

export const featureStatus: FeatureRow[] = [
  { key: "showcase", feature: "Centralized showcase, navigation, project selector, reset", module: "Platform", status: "Live", how: "Works fully in the browser; state is saved locally." },
  { key: "opp-filters", feature: "Opportunity filters, ranking, KPIs", module: "Business Development", status: "Live", how: "Live over fictional sample data." },
  { key: "opp-fit", feature: "Fit scoring, bid/no-bid, outreach draft", module: "Business Development", status: "Simulated", how: "Rules-based scoring and templates; nothing is sent." },
  { key: "estimator", feature: "Estimator, markup/margin, editable table, chart", module: "Estimation", status: "Live", how: "Live calculation using illustrative rates." },
  { key: "quotes", feature: "Supplier quote comparison", module: "Estimation", status: "Simulated", how: "Simulated integration with sample quotes." },
  { key: "proposal", feature: "Proposal draft + .txt download", module: "Estimation", status: "Simulated", how: "Template-based draft; the .txt download is a live browser feature." },
  { key: "scope", feature: "Scope-of-work extraction", module: "Estimation", status: "Simulated", how: "Rules-based extraction from a sample document." },
  { key: "pm-data", feature: "Portfolio KPIs, schedule, subcontractors, photos", module: "Project Management", status: "Simulated", how: "Sample data; site photos are stock/illustrative images, not real project sites." },
  { key: "site-report", feature: "Site note → daily report", module: "Project Management", status: "Simulated", how: "Rules-based note parser; unknown fields stay Unknown." },
  { key: "print", feature: "Report print / save as PDF", module: "Project Management", status: "Live", how: "Uses the browser print dialog." },
  { key: "contract", feature: "Contract clause extraction, citations, risk register, obligations", module: "Document & Risk", status: "Simulated", how: "Rules-based analysis of a fictional sample agreement." },
  { key: "qa", feature: "Contract Q&A", module: "Document & Risk", status: "Simulated", how: "Clause keyword matching with citations." },
  { key: "rfi", feature: "Draft RFIs", module: "Document & Risk", status: "Simulated", how: "Template draft for missing Exhibit C; approve or discard, never sent." },
  { key: "txt-upload", feature: ".txt agreement upload (local only)", module: "Document & Risk", status: "Live", how: "Read in the browser; never uploaded; same rules run on it." },
  { key: "pdf-upload", feature: "PDF upload parsing", module: "Document & Risk", status: "Future", how: "Not built in this demo." },
  { key: "receptionist", feature: "Receptionist conversation + lead creation", module: "Executive Assistant", status: "Simulated", how: "Scripted state machine, text only." },
  { key: "booking", feature: "Appointment booking", module: "Executive Assistant", status: "Simulated", how: "Mock calendar; no real bookings." },
  { key: "integrations", feature: "Email / calendar / telephony integrations", module: "Platform", status: "Future", how: "Not connected." },
  { key: "llm", feature: "Live LLM inference", module: "Platform", status: "Future", how: "Not used in this build." },
  { key: "mic", feature: "Microphone transcription", module: "Project Management", status: "Future", how: "Not built in this demo." },
  { key: "feeds", feature: "Real opportunity feeds", module: "Business Development", status: "Future", how: "Not connected; all opportunities are fictional." },
  { key: "agents", feature: "Autonomous background agents", module: "Platform", status: "Future", how: "Not built; every action needs human approval." },
  { key: "auth", feature: "Production authentication", module: "Platform", status: "Future", how: "Not built; the demo has no accounts." },
  { key: "roi", feature: "ROI calculator", module: "ROI", status: "Live", how: "Live calculation from your inputs." },
];
