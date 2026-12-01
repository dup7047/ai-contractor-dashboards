import { agreementsByProject } from "@/data/agreement";
import { opportunities } from "@/data/opportunities";
import { risksForProject } from "@/data/risks";
import { PROJECT_IDS } from "@/data/projects";
import { DEMO_TODAY, formatDate } from "@/lib/demoDate";
import { extractFindings, parseAgreement } from "@/lib/contract";
import { formatCurrency } from "@/lib/format";
import { estimateFor, followUpsAwaiting, qualifiedCount } from "@/state/selectors";
import type { DemoState, ProjectId } from "@/state/types";
import { slotById } from "@/data/slots";
import { projectById } from "@/data/projects";

export interface BriefingBullet {
  id: string;
  text: string;
  emphasis?: boolean;
}

export interface Briefing {
  date: string;
  bullets: BriefingBullet[];
}

const findingsByProject = Object.fromEntries(
  PROJECT_IDS.map((id) => [id, extractFindings(parseAgreement(agreementsByProject[id].text).clauses)]),
) as Record<ProjectId, ReturnType<typeof extractFindings>>;

const RISK_PHRASE: Record<string, string> = {
  "R-1": "drywall delay on AT-001 (high)",
  "R-4": "window delay on AT-002 (medium)",
  "R-5": "flooring window on AT-003 (low)",
};

export function buildBriefing(state: DemoState): Briefing {
  const bd = state.global.bd;
  const live = opportunities.filter((o) => bd.decisions[o.id] !== "rejected");
  const top = [...live].sort((a, b) => b.fitScore - a.fitScore)[0];
  const pid = state.activeProjectId;
  const sampleFindings = findingsByProject[pid];
  const est = estimateFor(state, pid);
  const proposal = state.projects[pid].estimate.proposal;
  const proposalText = proposal === "none" ? "proposal not yet generated (preview available in Estimation)" : proposal === "draft" ? "proposal drafted, awaiting approval" : "proposal approved (demo, not sent)";
  const reviewed = new Set(Object.values(state.projects).flatMap((p) => p.pm.reviewedRiskIds));
  const open = risksForProject(pid).filter((r) => !reviewed.has(r.id));
  const comp = sampleFindings.find((f) => f.id === "F-COMPLETION");
  const chg = sampleFindings.find((f) => f.id === "F-CHANGE");
  const lead = open.find((r) => r.projectId === pid && RISK_PHRASE[r.id]);
  const ea = state.projects[pid].assistant;
  const sim = ea.leads.filter((l) => l.source === "simulated-call").length;
  const booked = ea.bookings.map((id) => slotById(pid, id)?.label).filter(Boolean);
  const topLead = ea.leads[0];

  const bullets: BriefingBullet[] = [
    {
      id: "project",
      text: `${pid} · ${projectById(pid).name}: ${ea.calls.length} calls logged, ${ea.leads.length} leads${topLead ? `, first lead ${topLead.caller}` : ""}.`,
    },
    {
      id: "opps",
      text: top
        ? `${qualifiedCount(state)} qualified opportunities; top fit is ${top.title} at ${top.fitScore}%${bd.decisions["OPP-001"] === "approved" ? " (approved for pursuit)" : ""}.`
        : "No open opportunities.",
    },
    { id: "bid", text: `${pid} bid is ${formatCurrency(est.bid)}; ${proposalText}.` },
    {
      id: "risks",
      text: `${open.length} project risk${open.length === 1 ? "" : "s"} awaiting review${lead ? `: ${RISK_PHRASE[lead.id]}` : ""}.`,
      emphasis: open.some((r) => r.id === "R-1" || r.id === "R-4"),
    },
    {
      id: "contract",
      text: `Contract deadlines: Substantial Completion ${comp ? comp.value.split("due ")[1] : "not found"} (§8.1); change notice within ${chg ? chg.value : "not found"} (§12.1).`,
    },
    {
      id: "leads",
      text: `${ea.leads.length} leads on file (${sim} from simulated calls); ${booked.length} consultation${booked.length === 1 ? "" : "s"} booked (mock)${booked.length ? `: ${booked.join(", ")}` : ""}.`,
    },
    { id: "followups", text: `${followUpsAwaiting(state)} follow-up draft${followUpsAwaiting(state) === 1 ? "" : "s"} awaiting approval.` },
  ];
  return { date: formatDate(DEMO_TODAY, "weekday"), bullets };
}
