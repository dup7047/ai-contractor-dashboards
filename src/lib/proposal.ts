import { COST_LINES, FINISH_LABELS, LINE_LABELS, RATES_NOTE } from "@/data/rates";
import type { Finish, Project } from "@/data/types";
import { DEMO_TODAY, formatDate } from "./demoDate";
import type { ComparedQuote } from "./quotes";
import type { Estimate } from "./estimator";
import { formatCurrency, formatPercent } from "./format";

export interface ProposalInput {
  project: Pick<Project, "id" | "name" | "client" | "location">;
  projectType: string;
  sqft: number;
  finish: Finish;
  markupPct: number;
  /** e.g. "Drywall package"; defaults to the AT-001 package. */
  packageLabel?: string;
}

export interface Proposal {
  title: string;
  cover: string[];
  scope: string;
  costRows: { label: string; amount: number }[];
  totalCost: number;
  bid: number;
  exclusions: string[];
  supplier: string | null;
  status: string;
  text: string;
}

export function buildProposal(input: ProposalInput, estimate: Estimate, quote: ComparedQuote | null): Proposal {
  const { project } = input;
  const title = `Proposal: ${project.name} (${project.id})`;
  const cover = [`Atlas Construction (fictional) for ${project.client}`, `Project ${project.id}: ${project.name}`, `Prepared ${formatDate(DEMO_TODAY, "long")}`];
  const scope = `${input.projectType} of approximately ${input.sqft.toLocaleString("en-US")} sq. ft. at ${project.location}, with ${FINISH_LABELS[input.finish].toLowerCase()} finishes.`;
  const costRows = COST_LINES.map((l) => ({ label: LINE_LABELS[l], amount: estimate.lines[l] }));
  const exclusions = [
    "Permit fees, filing fees and expediter costs.",
    "Owner-supplied furniture, fixtures and equipment.",
    "Hazardous material abatement, if discovered.",
    "Work outside the scope summarized above; changes require a written Change Order.",
    `Assumes ${input.markupPct}% markup on cost; ${RATES_NOTE.toLowerCase()}.`,
  ];
  const supplier = quote ? `${input.packageLabel ?? "Drywall package"} supplier: ${quote.supplier} (${formatCurrency(quote.price)}, ${quote.leadDays} days). Simulated integration; verify equivalent scope.` : null;
  const status = "DRAFT: requires approval";
  const text = [
    title.toUpperCase(),
    ...cover,
    "",
    "SCOPE SUMMARY",
    scope,
    "",
    "COST SUMMARY",
    ...costRows.map((r) => `${r.label}: ${formatCurrency(r.amount)}`),
    `Total cost: ${formatCurrency(estimate.cost)}`,
    `Markup: ${formatPercent(input.markupPct)} (margin on bid ${formatPercent(estimate.margin * 100, 1)})`,
    "",
    `BID PRICE: ${formatCurrency(estimate.bid)}`,
    "",
    "EXCLUSIONS AND ASSUMPTIONS",
    ...exclusions.map((e) => `- ${e}`),
    ...(supplier ? ["", "SUPPLIER", supplier] : []),
    "",
    `Illustrative rates: ${RATES_NOTE}. Fictional sample data.`,
    status,
  ].join("\n");
  return { title, cover, scope, costRows, totalCost: estimate.cost, bid: estimate.bid, exclusions, supplier, status, text };
}
