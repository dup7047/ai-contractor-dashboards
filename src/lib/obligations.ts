import { addDays, formatDate } from "@/lib/demoDate";
import { commencementDate, extractFindings, parseLongDate, type Clause } from "@/lib/contract";

export interface Obligation {
  id: string;
  date: string | null; // ISO; null = rolling
  month: string; // "January 2027" or "Rolling"
  label: string;
  clauseId: string;
}

const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function monthOf(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

export function buildObligations(clauses: Clause[]): Obligation[] {
  const out: Obligation[] = [];
  const start = commencementDate(clauses);
  const findings = extractFindings(clauses);
  const comp = findings.find((f) => f.id === "F-COMPLETION");
  const days = comp ? Number(comp.title.match(/(\d+) calendar/)![1]) : null;
  const end = start && days ? addDays(start.iso, days) : null;

  if (start) out.push({ id: "commencement", date: start.iso, month: monthOf(start.iso), label: "Commencement", clauseId: start.clause.id });

  const pay = clauses.find((c) => /applications for payment by the (\d+)/i.test(c.text));
  if (pay && start && end) {
    const day = Number(pay.text.match(/by the (\d+)/i)![1]);
    let [y, m] = start.iso.split("-").map(Number);
    for (let i = 0; i < 24; i++) {
      const iso = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      if (iso > end) break;
      if (iso >= start.iso) out.push({ id: `pay-${y}-${String(m).padStart(2, "0")}`, date: iso, month: monthOf(iso), label: "Pay application due", clauseId: pay.id });
      m += 1;
      if (m > 12) { m = 1; y += 1; }
    }
  }

  const ins = clauses.find((c) => /certificates of insurance[^.]*expire on/i.test(c.text));
  const exp = ins ? parseLongDate(ins.text.replace(/^.*expire on/i, "")) : null;
  if (ins && exp) {
    const rem = addDays(exp, -30);
    out.push({ id: "insurance-reminder", date: rem, month: monthOf(rem), label: "Insurance renewal reminder", clauseId: ins.id });
    out.push({ id: "insurance-expiry", date: exp, month: monthOf(exp), label: "Insurance certificates expire", clauseId: ins.id });
  }

  if (end && comp) out.push({ id: "completion", date: end, month: monthOf(end), label: "Substantial Completion", clauseId: comp.clauseId });

  const chg = findings.find((f) => f.id === "F-CHANGE");
  if (chg) out.push({ id: "change-notice", date: null, month: "Rolling", label: `Change notice: ${chg.value} after awareness`, clauseId: chg.clauseId });

  const dated = out.filter((o) => o.date).sort((a, b) => a.date!.localeCompare(b.date!));
  return [...dated, ...out.filter((o) => !o.date)];
}

export function groupByMonth(list: Obligation[]): { month: string; items: Obligation[] }[] {
  const groups: { month: string; items: Obligation[] }[] = [];
  for (const o of list) {
    let g = groups.find((x) => x.month === o.month);
    if (!g) groups.push((g = { month: o.month, items: [] }));
    g.items.push(o);
  }
  return groups;
}

export function obligationDateText(o: Obligation): string {
  return o.date ? formatDate(o.date) : "Rolling";
}
