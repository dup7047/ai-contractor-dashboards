import { addDays, formatDate } from "@/lib/demoDate";

export interface Clause {
  id: string; // "8.2"
  section: number;
  text: string;
}
export interface Section {
  n: number;
  title: string;
  clauses: Clause[];
}
export interface ParsedAgreement {
  sections: Section[];
  clauses: Clause[];
  raw: string;
}

export function clauseDomId(id: string): string {
  return `clause-${id.replace(/\./g, "-")}`;
}

export function parseAgreement(text: string): ParsedAgreement {
  const sections: Section[] = [];
  const clauses: Clause[] = [];
  let cur: Section | null = null;
  let last: Clause | null = null;
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    const sec = t.match(/^SECTION\s+(\d+)\s*[—–-]\s*(.+)$/i);
    if (sec) {
      cur = { n: Number(sec[1]), title: sec[2].trim(), clauses: [] };
      sections.push(cur);
      last = null;
      continue;
    }
    const cl = t.match(/^(\d+)\.(\d+)\s+(.+)$/);
    if (cl) {
      const n = Number(cl[1]);
      if (!cur || cur.n !== n) {
        cur = sections.find((s) => s.n === n) ?? { n, title: `Section ${n}`, clauses: [] };
        if (!sections.includes(cur)) sections.push(cur);
      }
      last = { id: `${cl[1]}.${cl[2]}`, section: n, text: cl[3].trim() };
      cur.clauses.push(last);
      clauses.push(last);
      continue;
    }
    if (last) last.text += ` ${t}`;
  }
  return { sections, clauses, raw: text };
}

export type Severity = "high" | "deadline" | "medium" | "info";
export const SEVERITY_LABEL: Record<Severity, string> = {
  high: "High financial risk",
  deadline: "Important deadline",
  medium: "Medium",
  info: "Info",
};

export interface Finding {
  id: string;
  title: string;
  value: string;
  severity: Severity;
  clauseId: string;
  quote: string;
  sources: { clauseId: string; quote: string }[];
  detail?: string;
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

export function parseLongDate(s: string): string | null {
  const m = s.match(/([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/);
  if (!m) return null;
  const mi = MONTHS.indexOf(m[1].toLowerCase());
  if (mi < 0) return null;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${m[3]}-${p(mi + 1)}-${p(Number(m[2]))}`;
}

const find = (clauses: Clause[], re: RegExp) => clauses.find((c) => re.test(c.text));
const src = (c: Clause) => ({ clauseId: c.id, quote: c.text });

export function commencementDate(clauses: Clause[]): { iso: string; clause: Clause } | null {
  const c = find(clauses, /Commencement Date is [A-Za-z]+ \d{1,2}, \d{4}/);
  if (!c) return null;
  const iso = parseLongDate(c.text.replace(/^.*Commencement Date is/, ""));
  return iso ? { iso, clause: c } : null;
}

export function extractFindings(clauses: Clause[]): Finding[] {
  const out: Finding[] = [];

  const comp = find(clauses, /Substantial Completion[^.]*within[^.]*\((\d+)\)\s*(?:calendar\s+)?days/i);
  if (comp) {
    const days = Number(comp.text.match(/\((\d+)\)\s*(?:calendar\s+)?days/i)![1]);
    const start = commencementDate(clauses);
    const due = start ? addDays(start.iso, days) : null;
    out.push({
      id: "F-COMPLETION",
      title: `Completion within ${days} calendar days`,
      value: due ? `${days} days · due ${formatDate(due, "long")}` : `${days} days`,
      severity: "deadline",
      clauseId: comp.id,
      quote: comp.text,
      sources: [src(comp), ...(start ? [src(start.clause)] : [])],
      detail: due ? `Computed from Commencement Date ${formatDate(start!.iso, "long")} plus ${days} calendar days.` : undefined,
    });
  }

  const ld = find(clauses, /liquidated damages of \$([\d,]+) per day/i);
  if (ld) {
    const amt = ld.text.match(/liquidated damages of \$([\d,]+) per day/i)![1];
    out.push({ id: "F-LD", title: `$${amt}/day in potential delay damages`, value: `$${amt}/day`, severity: "high", clauseId: ld.id, quote: ld.text, sources: [src(ld)] });
  }

  const chg = find(clauses, /written notice of any claimed change[^.]*within[^.]*\((\d+)\)\s*business days/i);
  if (chg) {
    const n = chg.text.match(/\((\d+)\)\s*business days/i)![1];
    out.push({ id: "F-CHANGE", title: `Written change notice within ${n} business days`, value: `${n} business days`, severity: "deadline", clauseId: chg.id, quote: chg.text, sources: [src(chg)] });
  }

  const pay1 = find(clauses, /monthly applications for payment by the (\d+)(?:st|nd|rd|th) day/i);
  const pay2 = find(clauses, /pay each approved application within[^.]*\((\d+)\)\s*days/i);
  if (pay1 && pay2) {
    const day = pay1.text.match(/by the (\d+)/i)![1];
    const net = pay2.text.match(/\((\d+)\)\s*days/i)![1];
    out.push({
      id: "F-PAYMENT",
      title: `Monthly pay applications by the ${day}th; paid within ${net} days`,
      value: `Day ${day} / net ${net}`,
      severity: "info",
      clauseId: pay1.id,
      quote: pay1.text,
      sources: [src(pay1), src(pay2)],
    });
  }

  const ret = find(clauses, /Retainage of [^.]*\((\d+)%\)/i);
  if (ret) {
    const pct = ret.text.match(/\((\d+)%\)/)![1];
    out.push({ id: "F-RETAINAGE", title: `${pct}% retainage until Substantial Completion`, value: `${pct}%`, severity: "info", clauseId: ret.id, quote: ret.text, sources: [src(ret)] });
  }

  const ins = find(clauses, /certificates of insurance[^.]*expire on ([A-Za-z]+ \d{1,2}, \d{4})/i);
  if (ins) {
    const iso = parseLongDate(ins.text.replace(/^.*expire on/i, ""));
    out.push({
      id: "F-INSURANCE",
      title: `Insurance certificates expire ${iso ? formatDate(iso) : "(see clause)"}`,
      value: iso ? formatDate(iso) : "See clause",
      severity: "medium",
      clauseId: ins.id,
      quote: ins.text,
      sources: [src(ins)],
    });
  }
  return out;
}

export function findingById(findings: Finding[], id: string): Finding | undefined {
  return findings.find((f) => f.id === id);
}

export function findMissingFacts(parsed: ParsedAgreement): string[] {
  const out: string[] = [];
  const { clauses, raw } = parsed;
  const seen = new Set<string>();
  for (const c of clauses) {
    for (const m of c.text.matchAll(/\bExhibit ([A-Z])\b/g)) {
      const letter = m[1];
      if (seen.has(letter)) continue;
      seen.add(letter);
      const included = new RegExp(`^\\s*EXHIBIT\\s+${letter}\\b`, "im").test(raw);
      if (!included) out.push(`Exhibit ${letter}${/warrant/i.test(c.text) ? " (warranty)" : ""} is referenced in §${c.id} but not included.`);
    }
  }
  if (clauses.some((c) => /liquidated damages/i.test(c.text)) && !clauses.some((c) => /liquidated/i.test(c.text) && /\b(cap|not exceed|maximum)\b/i.test(c.text))) {
    out.push("No cap on liquidated damages found.");
  }
  if (!clauses.some((c) => /force majeure|weather/i.test(c.text))) {
    out.push("No weather or force-majeure time extension clause found.");
  }
  return out;
}

export interface RiskRow {
  id: string;
  risk: string;
  severity: Severity;
  exposure: string;
  clause: string;
  ownerAction: string;
}

const REGISTER: Record<string, { exposure: (f: Finding) => string; action: string | ((f: Finding) => string) }> = {
  "F-LD": { exposure: (f) => `${f.value} for each calendar day of delay`, action: "Review schedule contingency against the completion date; confirm no cap with counsel." },
  "F-CHANGE": { exposure: () => "Lost change-order recovery if notice is late", action: (f) => `Establish change-order notice reminders (${f.value}).` },
  "F-INSURANCE": { exposure: (f) => `Coverage lapse after ${f.value}`, action: "Request renewed certificates before the expiry date." },
};

export function buildRiskRegister(findings: Finding[]): RiskRow[] {
  return findings
    .filter((f) => f.id in REGISTER)
    .map((f) => ({ id: f.id, risk: f.title, severity: f.severity, exposure: REGISTER[f.id].exposure(f), clause: `§${f.clauseId}`, ownerAction: typeof REGISTER[f.id].action === "string" ? (REGISTER[f.id].action as string) : (REGISTER[f.id].action as (f: Finding) => string)(f) }));
}

export function recommendedActions(findings: Finding[]): string[] {
  const out: string[] = [];
  const comp = findings.find((f) => f.id === "F-COMPLETION");
  if (comp) out.push(`Review schedule contingency against the ${comp.value.split(" ")[0]}-day completion date`);
  const chg = findings.find((f) => f.id === "F-CHANGE");
  if (chg) out.push(`Establish change-order notice reminders (${chg.value})`);
  return out;
}
