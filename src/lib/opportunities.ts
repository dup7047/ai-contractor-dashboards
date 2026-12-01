import { company } from "@/data/company";
import type { OppStage, Opportunity } from "@/data/types";
import type { OppFilters } from "@/state/types";
import { DEMO_TODAY, daysBetween, formatDate } from "./demoDate";
import { formatCurrency } from "./format";

export const COMMERCIAL_TYPES = ["Commercial office", "Retail", "Hospitality", "Healthcare"];

export const EMPTY_FILTERS: OppFilters = { type: "", location: "", min: null, max: null, keywords: [] };

export const LOCATIONS = ["Manhattan", "Brooklyn", "Queens", "Bronx", "Staten Island", "New Jersey", "Westchester", "Long Island"];

const LOCATION_ALIASES: [RegExp, string][] = [
  [/\bnew jersey\b|\bnj\b/i, "New Jersey"],
  [/\bstaten island\b/i, "Staten Island"],
  [/\blong island\b(?! city)/i, "Long Island"],
  [/\bmanhattan\b/i, "Manhattan"],
  [/\bbrooklyn\b/i, "Brooklyn"],
  [/\bqueens\b/i, "Queens"],
  [/\bbronx\b/i, "Bronx"],
  [/\bwestchester\b/i, "Westchester"],
];

const TYPE_WORDS: [RegExp, string][] = [
  [/\bcommercial\b/i, "commercial"],
  [/\bresidential\b|\bhomes?\b|\bhouses?\b/i, "Residential"],
  [/\bhotels?\b|\bhospitality\b|\brestaurants?\b/i, "Hospitality"],
  [/\bretail\b|\bstores?\b/i, "Retail"],
  [/\bmedical\b|\bhealthcare\b|\bclinics?\b/i, "Healthcare"],
  [/\bschools?\b|\beducation\b/i, "Education"],
  [/\bindustrial\b|\bwarehouses?\b/i, "Industrial"],
];

const STOP = new Set([
  "find", "me", "show", "list", "get", "the", "a", "an", "in", "of", "for", "and", "to", "with", "on", "at", "or", "from",
  "renovation", "renovations", "projects", "project", "opportunities", "opportunity", "bids", "jobs", "between", "under",
  "over", "above", "below", "than", "less", "more", "about", "around", "up", "that", "are", "is", "all", "any", "new",
  "commercial", "residential", "manhattan", "brooklyn", "queens", "bronx", "island", "staten", "jersey", "westchester", "long", "nj",
  "million", "thousand", "k", "m", "i", "want", "need", "looking", "please", "my", "our", "valued", "value", "worth", "budget", "size",
]);

export interface ParsedQuery {
  type: string;
  location: string;
  min: number | null;
  max: number | null;
  keywords: string[];
}

function moneyValue(num: string, unit?: string): number {
  const n = parseFloat(num.replace(/,/g, ""));
  const u = (unit ?? "").toLowerCase();
  if (u === "k" || u === "thousand") return Math.round(n * 1_000);
  if (u === "m" || u === "million") return Math.round(n * 1_000_000);
  return Math.round(n);
}

const MONEY = String.raw`\$\s*([\d][\d,]*(?:\.\d+)?)\s*(k|m|million|thousand)?\b`;

/** Rules-based parser for free-text opportunity searches. */
export function parseOpportunityQuery(text: string): ParsedQuery {
  const out: ParsedQuery = { type: "", location: "", min: null, max: null, keywords: [] };
  let rest = text;

  // Value range / bounds
  const tokenRe = new RegExp(MONEY, "gi");
  const tokens = [...rest.matchAll(tokenRe)];
  if (tokens.length >= 2) {
    const a = moneyValue(tokens[0][1], tokens[0][2]);
    // A bare unit on the first token inherits from the second ("$250-$500k" style is not needed; keep explicit).
    const b = moneyValue(tokens[1][1], tokens[1][2]);
    out.min = Math.min(a, b);
    out.max = Math.max(a, b);
  } else if (tokens.length === 1) {
    const v = moneyValue(tokens[0][1], tokens[0][2]);
    const before = rest.slice(0, tokens[0].index).toLowerCase();
    if (/(over|above|more than|at least|min(imum)?|starting at|from)\s*$/.test(before)) out.min = v;
    else out.max = v;
  }
  rest = rest.replace(tokenRe, " ");

  // Location
  for (const [re, name] of LOCATION_ALIASES) {
    if (re.test(rest)) {
      out.location = name;
      rest = rest.replace(re, " ");
      break;
    }
  }

  // Sector
  for (const [re, name] of TYPE_WORDS) {
    if (re.test(rest)) {
      out.type = name === "commercial" ? "commercial" : name === "Residential" ? "residential" : name;
      rest = rest.replace(re, " ");
      break;
    }
  }

  out.keywords = rest
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w));
  return out;
}

function matchesType(o: Opportunity, type: string): boolean {
  if (!type) return true;
  if (type === "commercial") return COMMERCIAL_TYPES.includes(o.type);
  if (type === "residential") return o.type === "Residential";
  return o.type === type;
}

export function filterOpportunities(list: Opportunity[], f: OppFilters): Opportunity[] {
  return list.filter((o) => {
    if (!matchesType(o, f.type)) return false;
    if (f.location && o.region.toLowerCase() !== f.location.toLowerCase()) return false;
    if (f.min !== null && o.value < f.min) return false;
    if (f.max !== null && o.value > f.max) return false;
    if (f.keywords.length) {
      const hay = `${o.title} ${o.neighborhood} ${o.type} ${o.region}`.toLowerCase();
      if (!f.keywords.every((k) => hay.includes(k.toLowerCase()))) return false;
    }
    return true;
  });
}

/** Fit descending, then deadline ascending, then id. */

/** How well an opportunity type matches the active project's kind (higher is closer). */
export function typeAffinity(projectKind: string, oppType: string): number {
  const kind = projectKind.toLowerCase();
  const typ = oppType.toLowerCase();
  if (kind.includes("showroom")) {
    if (/retail|showroom|commercial/.test(typ)) return 3;
    return 0;
  }
  if (kind.includes("residential")) {
    if (/residential/.test(typ)) return 3;
    return 0;
  }
  if (kind.includes("office") || kind.includes("commercial")) {
    if (/commercial office/.test(typ) || typ === "commercial") return 3;
    if (/office/.test(typ)) return 3;
    if (/retail|hospitality/.test(typ)) return 1;
    return 0;
  }
  return typ && kind.includes(typ) ? 3 : 0;
}

/** Rank BD insights by type fit with the active project, then by score. */
export function rankInsights(list: Opportunity[], projectKind: string): Opportunity[] {
  return [...list].sort((a, b) => typeAffinity(projectKind, b.type) - typeAffinity(projectKind, a.type) || b.fitScore - a.fitScore || a.deadline.localeCompare(b.deadline) || a.id.localeCompare(b.id));
}

export function rankOpportunities(list: Opportunity[]): Opportunity[] {
  return [...list].sort((a, b) => b.fitScore - a.fitScore || a.deadline.localeCompare(b.deadline) || a.id.localeCompare(b.id));
}

export interface OppSummary {
  qualified: number;
  discovered: number;
  pipeline: number;
}

export function summarizeOpportunities(results: Opportunity[], decisions: Record<string, "approved" | "rejected">): OppSummary {
  return {
    qualified: results.filter((o) => o.fitScore >= 85 && decisions[o.id] !== "rejected").length,
    discovered: results.length,
    pipeline: results.reduce((s, o) => s + o.value, 0),
  };
}

export type BidVerdict = "Bid" | "Review" | "No-bid";

export interface BidRecommendation {
  verdict: BidVerdict;
  daysRemaining: number;
  reasons: string[];
}

export function recommendBid(opp: Opportunity, today: string = DEMO_TODAY): BidRecommendation {
  const days = daysBetween(today, opp.deadline);
  const reasons: string[] = [`Fit score ${opp.fitScore}%.`, `${days} days until the bid deadline (${formatDate(opp.deadline)}).`];
  let verdict: BidVerdict;
  if (opp.fitScore >= 85 && days >= 10) {
    verdict = "Bid";
    reasons.push("High fit with enough time to prepare a bid.");
  } else if (opp.fitScore >= 85) {
    verdict = "Review";
    reasons.push("High fit, but fewer than 10 days remain; confirm capacity before committing.");
  } else if (opp.fitScore >= 70) {
    verdict = "Review";
    reasons.push("Moderate fit; review the gaps before committing estimating time.");
  } else {
    verdict = "No-bid";
    reasons.push("Fit is below 70%; low expected win value for the effort.");
  }
  return { verdict, daysRemaining: days, reasons };
}

export interface OutreachDraft {
  to: string;
  subject: string;
  body: string;
}

export function draftOutreach(opp: Opportunity): OutreachDraft {
  const first = opp.customer.contact.replace(/^Dr\.\s*/, "Dr. ").split(" ").slice(0, opp.customer.contact.startsWith("Dr.") ? 2 : 1).join(" ");
  const body = [
    `Hello ${first},`,
    "",
    `Atlas Construction would like to be considered for "${opp.title}" (estimated value ${formatCurrency(opp.value)}). We understand the bid deadline is ${formatDate(opp.deadline, "long")}.`,
    "",
    "Relevant Atlas experience:",
    ...company.experience.map((e) => `- ${e}`),
    "",
    "We would welcome a short call to confirm scope and schedule before we submit a proposal.",
    "",
    "Regards,",
    "Atlas Construction (fictional)",
  ].join("\n");
  return { to: `${opp.customer.contact} <${opp.customer.email}>`, subject: `Atlas Construction: ${opp.title}`, body };
}

export function effectiveStage(o: Opportunity, decisions: Record<string, "approved" | "rejected">): OppStage {
  return decisions[o.id] === "approved" ? "approval" : o.stage;
}

export function stageCounts(list: Opportunity[], decisions: Record<string, "approved" | "rejected"> = {}): Record<OppStage, number> {
  const c: Record<OppStage, number> = { discovery: 0, qualification: 0, proposal: 0, approval: 0 };
  for (const o of list) c[effectiveStage(o, decisions)] += 1;
  return c;
}
