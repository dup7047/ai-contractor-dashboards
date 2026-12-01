import type { Clause, Finding, Severity } from "@/lib/contract";

export type Tint = "high" | "med" | "low";
export interface ClauseMark { tint: Tint; tag: string }

const TINT_OF: Record<Severity, Tint> = { high: "high", deadline: "med", medium: "low", info: "low" };
const RANK: Record<Tint, number> = { high: 3, med: 2, low: 1 };
const TAG: Record<string, string> = {
  "F-COMPLETION": "Time / Completion",
  "F-LD": "Liquidated damages",
  "F-CHANGE": "Change orders",
  "F-PAYMENT": "Payment terms",
  "F-RETAINAGE": "Retainage",
  "F-INSURANCE": "Insurance",
};

/** Map clause id -> tint + category tag, derived from the deterministic findings. */
export function clauseMarks(findings: Finding[]): Map<string, ClauseMark> {
  const m = new Map<string, ClauseMark>();
  for (const f of findings) {
    const tint = TINT_OF[f.severity];
    for (const id of new Set([f.clauseId, ...f.sources.map((s) => s.clauseId)])) {
      const cur = m.get(id);
      if (!cur || RANK[tint] > RANK[cur.tint]) m.set(id, { tint, tag: `${TAG[f.id] ?? "Clause"} · ${tint === "med" ? "medium" : tint}` });
    }
  }
  return m;
}

export function countTints(marks: Map<string, ClauseMark>, clauses: Clause[]) {
  const c = { high: 0, med: 0, low: 0 };
  for (const cl of clauses) {
    const t = marks.get(cl.id)?.tint;
    if (t) c[t]++;
  }
  return c;
}

export function riskScore(findings: Finding[]) {
  const n = (s: Severity) => findings.filter((f) => f.severity === s).length;
  const score = Math.min(98, (findings.length ? 22 : 0) + 24 * n("high") + 6 * n("deadline") + 2 * n("medium") + n("info"));
  const label = score >= 60 ? "High" : score >= 35 ? "Medium" : "Low";
  const favor = Math.max(-100, -(15 * n("high") + 5 * n("deadline")));
  return { score, label, favor };
}
