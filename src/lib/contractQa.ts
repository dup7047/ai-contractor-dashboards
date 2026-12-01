import { formatDate } from "@/lib/demoDate";
import { commencementDate, extractFindings, type Clause } from "@/lib/contract";
import type { QaAnswer } from "@/state/types";

export const NOT_FOUND = "Not found in the agreement.";

export const QA_SUGGESTIONS = [
  "When must the work be completed?",
  "What are the delay damages?",
  "How long do we have to give change notice?",
  "When do we get paid?",
  "When does insurance expire?",
  "Is there a warranty period?",
  "Who pays for parking?",
];

/** `clauses` are text patterns (not fixed IDs) so answers also work on an uploaded agreement. */
const INTENTS: { key: string; re: RegExp; clauses: RegExp[] }[] = [
  { key: "warranty", re: /warrant/i, clauses: [/warrant/i] },
  { key: "insurance", re: /insur|certificate/i, clauses: [/certificates of insurance[^.]*expire/i, /insurance of at least/i] },
  { key: "damages", re: /damage|penalt|liquidated|delay/i, clauses: [/liquidated damages/i] },
  { key: "change", re: /change|notice/i, clauses: [/written notice of any claimed change/i, /Change Order/i] },
  { key: "payment", re: /paid|pay\b|payment|invoice|retain/i, clauses: [/monthly applications for payment/i, /pay each approved application/i, /retainage/i] },
  { key: "completion", re: /complet|finish|deadline|how long|substantial|due/i, clauses: [/Substantial Completion of the Work within/i, /Commencement Date is/i] },
];

export function answerQuestion(question: string, clauses: Clause[]): QaAnswer {
  const intent = INTENTS.find((i) => i.re.test(question));
  if (!intent) return { found: false, text: NOT_FOUND, citations: [] };
  const hits = intent.clauses.map((re) => clauses.find((c) => re.test(c.text))).filter((c): c is Clause => !!c);
  if (hits.length === 0) return { found: false, text: NOT_FOUND, citations: [] };
  const citations = hits.map((c) => ({ clauseId: c.id, quote: c.text }));
  const refs = hits.map((c) => `§${c.id}`).join(", ");
  if (intent.key === "warranty") {
    return { found: false, text: `${NOT_FOUND} Exhibit C is referenced in §9.1 but not included. (${refs})`, citations };
  }
  if (intent.key === "completion") {
    const comp = extractFindings(clauses).find((f) => f.id === "F-COMPLETION");
    const start = commencementDate(clauses);
    if (comp && start) {
      const date = comp.value.split("due ")[1];
      return { found: true, text: `${comp.title}, counted from the Commencement Date of ${formatDate(start.iso, "long")}: ${date}. (${refs})`, citations };
    }
  }
  return { found: true, text: `${hits.map((c) => c.text).join(" ")} (${refs})`, citations };
}
