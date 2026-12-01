import { test, expect } from "@playwright/test";
import { agreementText } from "../../src/data/agreement";
import { buildRiskRegister, extractFindings, findMissingFacts, parseAgreement, recommendedActions } from "../../src/lib/contract";
import { answerQuestion, QA_SUGGESTIONS } from "../../src/lib/contractQa";
import { buildObligations } from "../../src/lib/obligations";

const parsed = parseAgreement(agreementText);
const findings = extractFindings(parsed.clauses);

test("parses sections and clauses", () => {
  expect(parsed.sections.length).toBe(14);
  expect(parsed.clauses.find((c) => c.id === "8.2")?.text).toContain("$2,500");
});

test("six findings; every quote is a substring of its clause", () => {
  expect(findings.map((f) => f.id)).toEqual(["F-COMPLETION", "F-LD", "F-CHANGE", "F-PAYMENT", "F-RETAINAGE", "F-INSURANCE"]);
  for (const f of findings) for (const s of f.sources) expect(parsed.clauses.find((c) => c.id === s.clauseId)!.text).toContain(s.quote);
});

test("completion date is 2027-07-03", () => {
  const f = findings.find((x) => x.id === "F-COMPLETION")!;
  expect(f.value).toContain("July 3, 2027");
  expect(f.severity).toBe("deadline");
  expect(findings.find((x) => x.id === "F-LD")!.severity).toBe("high");
});

test("missing facts and risk register", () => {
  expect(findMissingFacts(parsed)).toEqual([
    "Exhibit C (warranty) is referenced in §9.1 but not included.",
    "No cap on liquidated damages found.",
    "No weather or force-majeure time extension clause found.",
  ]);
  expect(buildRiskRegister(findings).map((r) => r.id)).toEqual(["F-LD", "F-CHANGE", "F-INSURANCE"]);
  expect(recommendedActions(findings)).toHaveLength(2);
});

test("Q&A cites clauses; out-of-scope is not found", () => {
  for (const q of QA_SUGGESTIONS.slice(0, 5)) {
    const a = answerQuestion(q, parsed.clauses);
    expect(a.found).toBe(true);
    expect(a.citations.length).toBeGreaterThan(0);
  }
  expect(answerQuestion(QA_SUGGESTIONS[0], parsed.clauses).text).toContain("July 3, 2027");
  expect(answerQuestion("Who pays for parking?", parsed.clauses).text).toBe("Not found in the agreement.");
  const w = answerQuestion("Is there a warranty period?", parsed.clauses);
  expect(w.text).toContain("Not found in the agreement.");
  expect(w.text).toContain("Exhibit C is referenced in §9.1 but not included.");
});

test("obligations", () => {
  const o = buildObligations(parsed.clauses);
  const dates = Object.fromEntries(o.map((x) => [x.id, x.date]));
  expect(dates.commencement).toBe("2027-01-04");
  expect(dates["insurance-reminder"]).toBe("2027-03-01");
  expect(dates["insurance-expiry"]).toBe("2027-03-31");
  expect(dates.completion).toBe("2027-07-03");
  expect(o.filter((x) => x.id.startsWith("pay-")).map((x) => x.date)).toEqual(["2027-01-25", "2027-02-25", "2027-03-25", "2027-04-25", "2027-05-25", "2027-06-25"]);
  expect(dates["change-notice"]).toBeNull();
});

test("agreement without clauses yields nothing", () => {
  const p = parseAgreement("Just some text.");
  expect(extractFindings(p.clauses)).toEqual([]);
  expect(answerQuestion("When must the work be completed?", p.clauses).text).toBe("Not found in the agreement.");
});

test("Q&A finds clauses by text, so it also works on differently numbered uploads", () => {
  const p = parseAgreement("SECTION 1 — TIME\n1.1 Liquidated damages of $900 per day may apply for each calendar day of delay.\n1.2 Unrelated clause.");
  const a = answerQuestion("What are the delay damages?", p.clauses);
  expect(a.found).toBe(true);
  expect(a.text).toContain("$900");
  expect(a.citations.map((c) => c.clauseId)).toEqual(["1.1"]);
});

test("AT-002 and AT-003 agreements drive distinct KPI findings", async () => {
  const { agreementsByProject } = await import("../../src/data/agreement");
  const f = (id: "AT-002" | "AT-003") => extractFindings(parseAgreement(agreementsByProject[id].text).clauses);
  const v = (list: ReturnType<typeof f>, id: string) => list.find((x) => x.id === id)?.value;
  const a = f("AT-002");
  expect(v(a, "F-COMPLETION")).toContain("150 days");
  expect(v(a, "F-LD")).toBe("$1,500/day");
  expect(v(a, "F-CHANGE")).toBe("7 business days");
  const c = f("AT-003");
  expect(v(c, "F-COMPLETION")).toContain("90 days");
  expect(v(c, "F-LD")).toBe("$1,000/day");
  expect(v(c, "F-CHANGE")).toBe("3 business days");
});
