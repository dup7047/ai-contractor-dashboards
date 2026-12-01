import { agreementText } from "@/data/agreement";
import { opportunities } from "@/data/opportunities";
import { risks } from "@/data/risks";
import { DEMO_TODAY, formatDate } from "@/lib/demoDate";
import { extractFindings, parseAgreement } from "@/lib/contract";
import { formatCurrency } from "@/lib/format";
import { estimateFor, followUpsAwaiting, qualifiedCount } from "@/state/selectors";
import type { DemoState } from "@/state/types";
import { slots } from "@/data/slots";

export interface BriefingBullet {
  id: string;
  text: string;
  emphasis?: boolean;
}

export interface Briefing {
  date: string;
  bullets: BriefingBullet[];
}

const sampleFindings = extractFindings(parseAgreement(agreementText).clauses);

export function buildBriefing(state: DemoState): Briefing {
  const bd = state.global.bd;
  const live = opportunities.filter((o) => bd.decisions[o.id] !== "rejected");
  const top = [...live].sort((a, b) => b.fitScore - a.fitScore)[0];
  const est = estimateFor(state, "AT-001");
  const proposal = state.projects["AT-001"].estimate.proposal;
  const proposalText = proposal === "none" ? "proposal not yet generated" : proposal === "draft" ? "proposal drafted, awaiting approval" : "proposal approved (demo, not sent)";
  const reviewed = new Set(Object.values(state.projects).flatMap((p) => p.pm.reviewedRiskIds));
  const open = risks.filter((r) => !reviewed.has(r.id));
  const comp = sampleFindings.find((f) => f.id === "F-COMPLETION");
  const chg = sampleFindings.find((f) => f.id === "F-CHANGE");
  const sim = state.global.assistant.leads.filter((l) => l.source === "simulated-call").length;
  const booked = state.global.assistant.bookings.map((id) => slots.find((s) => s.id === id)?.label).filter(Boolean);

  const bullets: BriefingBullet[] = [
    {
      id: "opps",
      text: top
        ? `${qualifiedCount(state)} qualified opportunities; top fit is ${top.title} at ${top.fitScore}%${bd.decisions["OPP-001"] === "approved" ? " (approved for pursuit)" : ""}.`
        : "No open opportunities.",
    },
    { id: "bid", text: `AT-001 bid is ${formatCurrency(est.bid)}; ${proposalText}.` },
    {
      id: "risks",
      text: `${open.length} project risk${open.length === 1 ? "" : "s"} awaiting review${open.some((r) => r.id === "R-1") ? ": drywall delay on AT-001 (high)" : ""}.`,
      emphasis: open.some((r) => r.id === "R-1"),
    },
    {
      id: "contract",
      text: `Contract deadlines: Substantial Completion ${comp ? comp.value.split("due ")[1] : "not found"} (§8.1); change notice within ${chg ? chg.value : "not found"} (§12.1).`,
    },
    {
      id: "leads",
      text: `${state.global.assistant.leads.length} leads on file (${sim} from simulated calls); ${booked.length} consultation${booked.length === 1 ? "" : "s"} booked (mock)${booked.length ? `: ${booked.join(", ")}` : ""}.`,
    },
    { id: "followups", text: `${followUpsAwaiting(state)} follow-up draft${followUpsAwaiting(state) === 1 ? "" : "s"} awaiting approval.` },
  ];
  return { date: formatDate(DEMO_TODAY, "weekday"), bullets };
}
