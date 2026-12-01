import type { ModuleMeta } from "./types";

export const modules: ModuleMeta[] = [
  {
    key: "bd",
    name: "Business Development",
    navKey: "opportunities",
    navLabel: "Opportunities",
    tagline: "Win more contracts",
    route: "/ai-solutions/business-development",
    title: "Opportunity pipeline",
    problem: "Find and qualify relevant projects instead of manually searching bid boards.",
    workflow: "Discovery → qualification → proposal draft → approval",
    nextStep: { label: "Estimate this bid", href: "/ai-solutions/estimation" },
  },
  {
    key: "estimation",
    name: "Estimation & Procurement",
    navKey: "estimation",
    navLabel: "Estimation",
    tagline: "Protect profit margins",
    route: "/ai-solutions/estimation",
    title: "Estimate workspace",
    problem: "Build consistent estimates and compare supplier quotes without spreadsheet rework.",
    workflow: "Scope intake → cost build-up → quote comparison → proposal draft → approval",
    nextStep: { label: "Review the contract", href: "/ai-solutions/document-intelligence" },
  },
  {
    key: "pm",
    name: "Project Management",
    navKey: "projects",
    navLabel: "Projects",
    tagline: "Deliver projects on time",
    route: "/ai-solutions/project-management",
    title: "Project command center",
    problem: "Turn daily site updates into reports, and surface schedule risk early.",
    workflow: "Site update → structured report → risk detection → follow-up → approval",
    nextStep: { label: "Handle customer communications", href: "/ai-solutions/executive-assistant" },
  },
  {
    key: "documents",
    name: "Document & Risk",
    navKey: "documents",
    navLabel: "Documents",
    tagline: "Prevent costly mistakes",
    route: "/ai-solutions/document-intelligence",
    title: "Contract intelligence",
    problem: "Find deadlines, penalties and missing facts in contracts before they cost money.",
    workflow: "Ingest → extract → cite → human review → reminder",
    nextStep: { label: "Track construction", href: "/ai-solutions/project-management" },
  },
  {
    key: "assistant",
    name: "Executive Assistant",
    navKey: "assistant",
    navLabel: "Assistant",
    tagline: "Reduce administrative work",
    route: "/ai-solutions/executive-assistant",
    title: "Receptionist workspace",
    problem: "Capture every inquiry, book consultations and keep leaders briefed.",
    workflow: "Call → qualify → lead record → booking → follow-up → approval",
    nextStep: { label: "Back to AI Applications", href: "/ai-solutions" },
  },
  {
    key: "roi",
    name: "ROI calculator",
    navKey: "roi",
    navLabel: "ROI calculator",
    tagline: "Measure recovered time",
    route: "/roi-calculator",
    title: "Business ROI calculator",
    problem: "Estimate the financial value of the time AI gives back to your team.",
    workflow: "Inputs → recovered hours → productivity value → net of fees",
    nextStep: { label: "Back to Overview", href: "/" },
  },
];

export const NAV_ITEMS: { key: string; label: string; href: string }[] = [
  { key: "overview", label: "Overview", href: "/" },
  { key: "applications", label: "AI Applications", href: "/ai-solutions" },
  ...modules.slice(0, 5).map((m) => ({ key: m.navKey, label: m.navLabel, href: m.route })),
  { key: "roi", label: "ROI calculator", href: "/roi-calculator" },
  { key: "status", label: "Status", href: "/status" },
];

export function moduleByKey(key: ModuleMeta["key"]): ModuleMeta {
  return modules.find((m) => m.key === key)!;
}
