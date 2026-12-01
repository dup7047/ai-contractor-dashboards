import { parseLongDate, type Clause, type Finding, type Severity } from "@/lib/contract";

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

const num = (v: string | undefined) => Number((v ?? "").replace(/[^\d.]/g, "")) || 0;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** Pure: score derived from the contract's own terms (LD, completion, retainage, notice, payment, insurance expiry, missing facts). */
export function riskScore(findings: Finding[], facts: string[] = [], today = "2026-12-01") {
  const val = (id: string) => findings.find((f) => f.id === id)?.value;
  const ld = num(val("F-LD")?.split("/")[0]);
  const days = num(val("F-COMPLETION")?.split(" ")[0]);
  const notice = num(val("F-CHANGE")?.split(" ")[0]);
  const ret = num(val("F-RETAINAGE"));
  const net = num(val("F-PAYMENT")?.split("net ")[1]);
  const insTitle = findings.find((f) => f.id === "F-INSURANCE")?.quote ?? "";
  const exp = insTitle.match(/expire on ([A-Za-z]+ \d{1,2}, \d{4})/i)?.[1];
  const expIso = exp ? parseLongDate(exp) : null;
  const insDays = expIso ? Math.round((Date.parse(expIso) - Date.parse(today)) / 86400000) : null;
  let score = 15;
  score += clamp(ld / 100, 0, 30); // liquidated damages per day
  if (days) score += clamp((240 - days) / 6, 0, 25); // tighter schedule = more risk
  if (notice) score += clamp((10 - notice) * 2, 0, 16); // shorter notice window
  score += clamp(ret, 0, 12); // retainage withheld
  if (net) score += clamp(net / 6, 0, 10); // slower payment
  if (insDays !== null) score += clamp((200 - insDays) / 10, 0, 10); // insurance expiring soon
  score += 2 * facts.length;
  score = Math.min(98, Math.round(score));
  const n = (s: Severity) => findings.filter((f) => f.severity === s).length;
  const label = score >= 60 ? "High" : score >= 35 ? "Medium" : "Low";
  const favor = Math.max(-100, -(15 * n("high") + 5 * n("deadline")));
  return { score, label, favor };
}
