import type { Page } from "@playwright/test";
import { test, expect } from "./helpers";

const DOC = "/ai-solutions/document-intelligence";

/** Click a finding's source link and assert the clause is highlighted, focused, in view, and contains the claimed fact. */
async function checkSource(page: Page, findingId: string, clauseTestId: string, fact: RegExp) {
  await page.getByTestId(`finding-source-${findingId}`).click();
  const clause = page.getByTestId(clauseTestId);
  await expect(clause).toHaveAttribute("aria-current", "true");
  await expect(clause).toBeFocused();
  await expect(clause.locator("mark")).toBeVisible();
  await expect(clause).toContainText(fact);
  // the clause is scrolled into the viewer's visible area
  const inView = await page.evaluate(
    ([vid, cid]) => {
      const v = document.querySelector(`[data-testid="${vid}"]`)!.getBoundingClientRect();
      const c = document.querySelector(`[data-testid="${cid}"]`)!.getBoundingClientRect();
      return c.top >= v.top - 1 && c.bottom <= v.bottom + 1;
    },
    ["doc-viewer", clauseTestId],
  );
  expect(inView, `${clauseTestId} visible within the viewer`).toBe(true);
  // only one clause is highlighted at a time
  await expect(page.locator('[data-testid="doc-viewer"] [aria-current="true"]')).toHaveCount(1);
}

test("Docs: KPIs, workspace rows, disclaimer, analysis populated on first load", async ({ page }) => {
  await page.goto(DOC);
  await expect(page.getByTestId("kpi-completion")).toContainText("180 days");
  await expect(page.getByTestId("kpi-damages")).toContainText("$2,500/day");
  await expect(page.getByTestId("kpi-notice")).toContainText("5-day notice");
  const ws = page.getByTestId("panel-workspace");
  await expect(ws).toContainText("Section 8 | Completion within 180 days");
  await expect(ws).toContainText("Section 8 | Potential delay damages");
  await expect(ws).toContainText("Section 12 | Written change notice");
  await expect(page.getByTestId("panel-findings")).toContainText("Review delay exposure and create draft notice reminder.");
  await expect(page.getByTestId("legal-disclaimer")).toContainText("Not legal advice");
  await expect(page.getByTestId("legal-disclaimer")).toContainText("require human verification");
  await expect(page.getByTestId("analysis-progress")).toContainText("Analysis complete · 6 findings");
  await expect(page.getByTestId("finding-F-LD")).toBeVisible();
  await expect(page.getByTestId("doc-viewer")).toBeVisible();
  await expect(page.getByTestId("clause-8-2")).toContainText("$2,500 per day");
  await expect(page.getByTestId("risk-register")).toBeVisible();
  await expect(page.getByTestId("missing-facts")).toBeVisible();
  await expect(page.getByTestId("obligation-calendar")).toBeVisible();
});

test("Docs: analyze shows findings, each source link highlights the matching clause", async ({ page }) => {
  await page.goto(DOC);
  await page.getByTestId("primary-action").click(); // re-run
  await expect(page.getByTestId("analysis-progress")).toContainText("Analysis complete · 6 findings");
  await expect(page.getByTestId("finding-F-COMPLETION")).toContainText("180");
  await expect(page.getByTestId("finding-F-COMPLETION")).toContainText("July 3, 2027");
  await expect(page.getByTestId("finding-F-LD")).toContainText("$2,500/day");
  await expect(page.getByTestId("finding-F-LD")).toContainText("High financial risk");
  await expect(page.getByTestId("finding-F-CHANGE")).toContainText("5 business days");
  await expect(page.getByTestId("finding-F-PAYMENT")).toContainText("30 days");
  await expect(page.getByTestId("finding-F-RETAINAGE")).toContainText("10%");
  await expect(page.getByTestId("finding-F-INSURANCE")).toContainText("Mar 31, 2027");
  await expect(page.getByText("Establish change-order notice reminders (5 business days)").first()).toBeVisible();
  // quotes are verbatim clause text, and each source link goes to the clause that contains the fact
  await checkSource(page, "F-COMPLETION", "clause-8-1", /one hundred eighty \(180\) calendar days/);
  await checkSource(page, "F-LD", "clause-8-2", /\$2,500 per day/);
  await checkSource(page, "F-CHANGE", "clause-12-1", /five \(5\) business days/);
  await checkSource(page, "F-PAYMENT", "clause-5-1", /25th day of each month/);
  await checkSource(page, "F-RETAINAGE", "clause-5-3", /ten percent \(10%\)/);
  await checkSource(page, "F-INSURANCE", "clause-10-3", /March 31, 2027/);
  // secondary source links (payment terms, commencement date)
  await page.getByTestId("finding-source-F-PAYMENT-5-2").click();
  await expect(page.getByTestId("clause-5-2")).toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("clause-5-2")).toContainText("thirty (30) days");
  await page.getByTestId("finding-source-F-COMPLETION-3-1").click();
  await expect(page.getByTestId("clause-3-1")).toContainText("January 4, 2027");
  await expect(page.getByTestId("clause-3-1")).toBeFocused();
  // the highlight survives a reload (persisted state)
  await page.reload();
  await expect(page.getByTestId("clause-3-1")).toHaveAttribute("aria-current", "true");
});

test("Docs: risk register, missing facts, obligation calendar", async ({ page }) => {
  await page.goto(DOC);
  const reg = page.getByTestId("risk-register");
  await expect(reg.locator("tbody tr")).toHaveCount(3);
  await expect(reg).toContainText("$2,500/day for each calendar day of delay");
  await expect(reg).toContainText("§8.2");
  await expect(reg).toContainText("§12.1");
  await expect(reg).toContainText("§10.3");
  await expect(reg).toContainText("Request renewed certificates before the expiry date.");
  const missing = page.getByTestId("missing-facts");
  await expect(missing).toContainText("Exhibit C (warranty) is referenced in §9.1 but not included.");
  await expect(missing).toContainText("No cap on liquidated damages found.");
  await expect(missing).toContainText("No weather or force-majeure time extension clause found.");
  await expect(page.getByTestId("obligation-commencement")).toContainText("Jan 4, 2027");
  await expect(page.getByTestId("obligation-insurance-reminder")).toContainText("Mar 1, 2027");
  await expect(page.getByTestId("obligation-insurance-expiry")).toContainText("Mar 31, 2027");
  await expect(page.getByTestId("obligation-completion")).toContainText("Jul 3, 2027");
  await expect(page.getByTestId("obligation-change-notice")).toContainText("5 business days");
  await expect(page.getByTestId("obligation-calendar").locator('[data-testid^="obligation-pay-"]')).toHaveCount(6);
  await expect(page.getByTestId("obligation-pay-2027-01")).toContainText("Jan 25, 2027");
  await expect(page.getByTestId("obligation-pay-2027-06")).toContainText("Jun 25, 2027");
});

test("Docs: Q&A cites a clause, unknown questions are not found", async ({ page }) => {
  await page.goto(DOC);
  const q = async (text: string) => {
    await page.getByTestId("qa-input").fill(text);
    await page.getByTestId("qa-submit").click();
  };
  await q("What are the liquidated damages?");
  await expect(page.getByTestId("qa-answer")).toContainText("$2,500 per day");
  await expect(page.getByTestId("qa-citation")).toContainText("§8.2");
  await expect(page.getByTestId("qa-citation")).toContainText("Liquidated damages of $2,500 per day");
  await expect(page.getByTestId("qa-input")).toHaveValue("");
  await page.getByTestId("qa-suggestion-1").click();
  await expect(page.getByTestId("qa-answer")).toContainText("July 3, 2027");
  await expect(page.getByTestId("qa-citation")).toContainText("§8.1");
  await page.getByTestId("qa-suggestion-3").click();
  await expect(page.getByTestId("qa-answer")).toContainText("five (5) business days");
  await expect(page.getByTestId("qa-citation")).toContainText("§12.1");
  await page.getByTestId("qa-suggestion-4").click();
  await expect(page.getByTestId("qa-answer")).toContainText("thirty (30) days");
  await expect(page.getByTestId("qa-citation")).toContainText("§5.2");
  await page.getByTestId("qa-suggestion-5").click();
  await expect(page.getByTestId("qa-answer")).toContainText("March 31, 2027");
  await expect(page.getByTestId("qa-citation")).toContainText("§10.3");
  await page.getByTestId("qa-suggestion-6").click();
  await expect(page.getByTestId("qa-answer")).toContainText("Not found in the agreement.");
  await expect(page.getByTestId("qa-answer")).toContainText("Exhibit C is referenced in §9.1 but not included.");
  await page.getByTestId("qa-suggestion-7").click();
  await expect(page.getByTestId("qa-answer")).toContainText("Not found in the agreement.");
  await expect(page.getByTestId("qa-citation")).toHaveCount(0);
  await q("What is the colour of the office carpet?");
  await expect(page.getByTestId("qa-answer")).toContainText("Not found in the agreement.");
  await expect(page.getByText("Earlier questions (7)")).toBeVisible();
});

test("Docs: draft change-notice reminder, approve and discard (never sent)", async ({ page }) => {
  await page.goto(DOC);
  await expect(page.getByTestId("notice-draft")).toHaveCount(0);
  await page.getByTestId("notice-draft-button").click();
  const d = page.getByTestId("notice-draft");
  await expect(d).toContainText("§12.1");
  await expect(d).toContainText("five (5) business days");
  await expect(d).toContainText("Dec 8, 2026");
  await expect(page.getByTestId("notice-status")).toContainText("awaiting approval (demo, not sent)");
  await page.getByTestId("notice-approve").click();
  await expect(page.getByTestId("notice-status")).toContainText("Approved (demo, not sent)");
  await expect(page.getByTestId("notice-approve")).toBeDisabled();
  await expect(page.getByTestId("notice-discard")).toBeDisabled();
  await expect(page.getByTestId("notice-status")).not.toContainText(/\bsent\b(?!\))/);
  // a fresh draft can be discarded instead
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset to initial state");
  await page.getByTestId("notice-draft-button").click();
  await page.getByTestId("notice-discard").click();
  await expect(page.getByTestId("notice-status")).toContainText("Discarded (demo, not sent)");
});

test("Docs: simulated Draft RFI for missing Exhibit C, approve and discard (never sent)", async ({ page }) => {
  await page.goto(DOC);
  await expect(page.getByTestId("rfi-draft")).toHaveCount(0);
  await page.getByTestId("rfi-draft-button").click();
  await expect(page.getByTestId("rfi-draft")).toContainText("Exhibit C");
  await expect(page.getByTestId("rfi-status")).toContainText("awaiting approval (demo, not sent)");
  await page.getByTestId("rfi-approve").click();
  await expect(page.getByTestId("rfi-status")).toContainText("Approved (demo, not sent)");
  await expect(page.getByTestId("rfi-approve")).toBeDisabled();
  await page.getByTestId("rfi-draft-button").click();
  await page.getByTestId("rfi-discard").click();
  await expect(page.getByTestId("rfi-status")).toContainText("Discarded (demo, not sent)");
});

test("Docs: .txt upload is shown and analyzed; other files are rejected; sample restores", async ({ page }) => {
  await page.goto(DOC);
  const text = [
    "SECTION 1 — TEST AGREEMENT",
    "1.1 The Contractor shall achieve Substantial Completion within ninety (90) calendar days after the Commencement Date.",
    "SECTION 2 — TIME",
    "2.1 The Commencement Date is March 1, 2027.",
    "2.2 Liquidated damages of $900 per day may apply for each calendar day of delay beyond the contractual completion date.",
    "2.3 UNIQUE-UPLOAD-MARKER clause for this test.",
  ].join("\n");
  await page.getByTestId("doc-upload").setInputFiles({ name: "my-agreement.txt", mimeType: "text/plain", buffer: Buffer.from(text) });
  await expect(page.getByTestId("doc-upload-status")).toContainText("Loaded my-agreement.txt locally (never uploaded).");
  await expect(page.getByTestId("doc-viewer")).toContainText("UNIQUE-UPLOAD-MARKER");
  await expect(page.getByTestId("doc-viewer")).not.toContainText("Harborview Office Partners");
  await expect(page.getByTestId("kpi-damages")).toContainText("$900/day");
  await expect(page.getByTestId("kpi-completion")).toContainText("90 days");
  await expect(page.getByTestId("kpi-notice")).toContainText("Not found");
  await expect(page.getByTestId("panel-workspace")).toContainText("Change notice: not found in the agreement");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("finding-F-LD")).toContainText("$900/day");
  await expect(page.getByTestId("finding-F-COMPLETION")).toContainText("May 30, 2027");
  await expect(page.getByTestId("finding-F-CHANGE")).toHaveCount(0);
  await page.getByTestId("finding-source-F-LD").click();
  await expect(page.getByTestId("clause-2-2")).toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("clause-2-2")).toContainText("$900 per day");
  await expect(page.getByTestId("missing-facts")).toContainText("No cap on liquidated damages found.");
  await expect(page.getByTestId("notice-draft-button")).toBeDisabled();
  // Q&A runs against the uploaded text
  await page.getByTestId("qa-suggestion-3").click();
  await expect(page.getByTestId("qa-answer")).toContainText("Not found in the agreement.");
  await page.getByTestId("qa-suggestion-2").click();
  await expect(page.getByTestId("qa-answer")).toContainText("$900");
  // unsupported types
  await page.getByTestId("doc-upload").setInputFiles({ name: "x.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
  await expect(page.getByTestId("doc-upload-status")).toContainText("PDF parsing is a future feature");
  await page.getByTestId("doc-upload").setInputFiles({ name: "x.docx", mimeType: "application/octet-stream", buffer: Buffer.from("x") });
  await expect(page.getByTestId("doc-upload-status")).toContainText("Only .txt files are supported");
  await expect(page.getByTestId("doc-viewer")).toContainText("UNIQUE-UPLOAD-MARKER");
  // back to the sample
  await page.getByTestId("doc-open-sample").click();
  await expect(page.getByTestId("doc-viewer")).toContainText("Harborview Office Partners");
  await expect(page.getByTestId("kpi-damages")).toContainText("$2,500/day");
  await expect(page.getByTestId("finding-F-LD")).toBeVisible();
  await expect(page.getByTestId("analysis-progress")).toContainText("Analysis complete · 6 findings");
});
