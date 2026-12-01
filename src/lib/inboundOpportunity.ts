import { splitFit } from "@/data/opportunities";
import type { Lead, OppType, Opportunity, ProjectId } from "@/data/types";
import { addBusinessDays, DEMO_TODAY } from "@/lib/demoDate";
import type { InboundOpportunity } from "@/lib/demoStore";

/** Parse a lead budget string ("$550k to $600k", "120000") into a midpoint dollar value. */
export function parseLeadBudget(raw: string): number {
  if (!raw || raw === "Unknown") return 0;
  const nums = [...raw.matchAll(/(\d+(?:\.\d+)?)\s*([kKmMbB])?/g)].map((m) => {
    const n = Number(m[1]);
    const u = (m[2] ?? "").toLowerCase();
    return u === "k" ? n * 1_000 : u === "m" ? n * 1_000_000 : u === "b" ? n * 1_000_000_000 : n;
  });
  if (!nums.length) return 0;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

export function isInboundOpportunityId(id: string): boolean {
  return id.startsWith("INBOUND-");
}

const TYPE_RULES: [RegExp, OppType][] = [
  [/restaurant|hotel|cafe|bar\b|hospitality/i, "Hospitality"],
  [/clinic|medical|dental|health/i, "Healthcare"],
  [/school|classroom|education/i, "Education"],
  [/warehouse|epoxy|service-bay|bay\b|parking|garage|industrial|canopy/i, "Industrial"],
  [/showroom|retail|store|boutique|signage|lobby/i, "Retail"],
  [/kitchen|bath|brownstone|townhouse|apartment|condo|home|house|residen|extension|roof|deck|unit|loft|basement|attic|conversion/i, "Residential"],
  [/office|tenant|coworking/i, "Commercial office"],
];

/** Opportunity type from the lead's scope (falls back to the caller's role, then Residential). */
export function inboundType(scope: string, caller = ""): OppType {
  for (const [re, t] of TYPE_RULES) if (re.test(scope)) return t;
  for (const [re, t] of TYPE_RULES) if (re.test(caller)) return t;
  return "Residential";
}

const REGIONS: [RegExp, string][] = [
  [/brooklyn|park slope|carroll gardens|windsor terrace|williamsburg|bushwick|red hook|bay ridge/i, "Brooklyn"],
  [/queens|long island city|lic\b|astoria|sunnyside|flushing|jamaica/i, "Queens"],
  [/manhattan|midtown|soho|tribeca|chelsea|harlem|village/i, "Manhattan"],
  [/bronx/i, "Bronx"],
  [/staten/i, "Staten Island"],
  [/hoboken|jersey|newark|nj\b/i, "New Jersey"],
  [/westchester|yonkers/i, "Westchester"],
];

export function inboundRegion(location: string): string {
  for (const [re, r] of REGIONS) if (re.test(location)) return r;
  return "New York";
}

const BASE_VALUE: Record<OppType, number> = { "Commercial office": 450000, Residential: 180000, Hospitality: 350000, Retail: 250000, Healthcare: 400000, Education: 300000, Industrial: 120000 };

/** Value from the budget; with no budget, a modest estimate from size/type so the card is never $0. */
export function inboundValue(budget: string, scope: string, type: OppType): number {
  const fromBudget = parseLeadBudget(budget);
  if (fromBudget > 0) return fromBudget;
  const sq = scope.match(/([\d,]{3,7})\s*sq/i);
  if (sq) return Math.round((Number(sq[1].replace(/,/g, "")) * 150) / 5000) * 5000;
  return BASE_VALUE[type];
}

function hash(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Inbound follow-up due 10-20 business days (2-4 weeks) after the demo date. */
export function inboundDueDate(id: string): string {
  return addBusinessDays(DEMO_TODAY, 10 + (hash(id) % 11));
}

/** Fit 62-84 (kept below the 85% "qualified" bar until a human qualifies it). */
export function inboundFit(type: OppType, row: { budget: string; location: string; scope: string; timeline?: string }): number {
  let fit = 60;
  fit += type === "Residential" || type === "Commercial office" ? 10 : 6;
  if (parseLeadBudget(row.budget) > 0) fit += 6;
  if (inboundRegion(row.location) !== "New York") fit += 5;
  if (row.scope && row.scope !== "Unknown") fit += 3;
  return Math.min(84, fit);
}

/** Map an EA lead (via select.inboundOpportunities) into a catalog-shaped Opportunity for the BD table and pipeline. */
export function inboundToOpportunity(row: InboundOpportunity, projectId: ProjectId): Opportunity {
  const type = inboundType(row.scope, row.caller);
  const fit = inboundFit(type, row);
  const email = row.contact.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0] ?? "";
  const phone = row.contact.match(/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/)?.[0] ?? "";
  const name = row.caller.split(" (")[0];
  const role = row.caller.match(/\(([^)]+)\)/)?.[1] ?? "Inbound lead";
  return {
    id: row.id,
    title: row.title,
    type,
    region: inboundRegion(row.location),
    neighborhood: row.location && row.location !== "Unknown" ? row.location : "New York",
    value: inboundValue(row.budget, row.scope, type),
    fitScore: fit,
    fitFactors: splitFit(fit),
    rationale: ["Inbound lead from the Executive Assistant"],
    deadline: inboundDueDate(row.id),
    stage: "discovery",
    customer: { org: name, contact: name, role, email, phone },
    linkedProjectId: projectId,
  };
}

export function fromLead(lead: Lead, projectId: ProjectId): Opportunity {
  const title =
    lead.scope && lead.scope !== "Unknown" ? `${lead.caller} — ${lead.scope}` : `${lead.caller} (inbound lead)`;
  return inboundToOpportunity(
    {
      id: `INBOUND-${lead.id}`,
      title,
      stage: "discovery",
      inbound: true,
      leadId: lead.id,
      caller: lead.caller,
      scope: lead.scope,
      location: lead.location,
      budget: lead.budget,
      contact: lead.contact,
      source: lead.source,
    },
    projectId,
  );
}
