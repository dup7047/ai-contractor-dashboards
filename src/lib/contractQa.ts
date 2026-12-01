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

const INTENTS: { key: string; re: RegExp; ids: string[] }[] = [
  { key: "warranty", re: /warrant/i, ids: ["9.1"] },
  { key: "insurance", re: /insur|certificate/i, ids: ["10.3", "10.1"] },
  { key: "damages", re: /damage|penalt|liquidated|delay/i, ids: ["8.2"] },
  { key: "change", re: /change|notice/i, ids: ["12.1", "12.2"] },
  { key: "payment", re: /paid|pay\b|payment|invoice|retain/i, ids: ["5.1", "5.2", "5.3"] },
  { key: "completion", re: /complet|finish|deadline|how long|substantial|due/i, ids: ["8.1", "3.1"] },
];

export function answerQuestion(question: string, clauses: Clause[]): QaAnswer {
  const intent = INTENTS.find((i) => i.re.test(question));
  if (!intent) return { found: false, text: NOT_FOUND, citations: [] };
  const hits = intent.ids.map((id) => clauses.find((c) => c.id === id)).filter((c): c is Clause => !!c);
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
