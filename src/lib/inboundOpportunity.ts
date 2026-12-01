import type { Lead, Opportunity, ProjectId } from "@/data/types";
import { addDays, DEMO_TODAY } from "@/lib/demoDate";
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

/** Map an EA lead (via select.inboundOpportunities) into a catalog-shaped Opportunity for the BD table and pipeline. */
export function inboundToOpportunity(row: InboundOpportunity, projectId: ProjectId): Opportunity {
  return {
    id: row.id,
    title: row.title,
    type: "Commercial office",
    region: "New York",
    neighborhood: row.location && row.location !== "Unknown" ? row.location : "New York",
    value: parseLeadBudget(row.budget),
    fitScore: 0,
    fitFactors: { sector: 0, location: 0, size: 0, timeline: 0 },
    rationale: ["Inbound lead from the Executive Assistant"],
    deadline: addDays(DEMO_TODAY, 30),
    stage: "discovery",
    customer: {
      org: row.caller,
      contact: row.caller,
      role: "Inbound lead",
      email: row.contact.includes("@") ? row.contact : "",
      phone: row.contact.includes("@") ? "" : row.contact,
    },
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
