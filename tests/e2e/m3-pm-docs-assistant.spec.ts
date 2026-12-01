import { test, expect } from "@playwright/test";

const PM = "/ai-solutions/project-management";
const DOC = "/ai-solutions/document-intelligence";
const EA = "/ai-solutions/executive-assistant";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

function track(page: import("@playwright/test").Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}
const noOverflow = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test("PM: KPIs, report, unknowns, risks, tasks", async ({ page }) => {
  const errors = track(page);
  await page.goto(PM);
  await expect(page.getByTestId("kpi-active-jobs")).toContainText("8");
  await expect(page.getByTestId("kpi-risks")).toContainText("3 awaiting review");
  await expect(page.getByTestId("kpi-deadlines")).toContainText("12");
  await expect(page.getByTestId("progress-drywall")).toContainText("Delayed 3 days");
  await expect(page.getByTestId("gantt-bar-drywall")).toBeVisible();
  await page.getByTestId("gantt-list-toggle").click();
  await expect(page.getByRole("table", { name: "Schedule tasks" })).toBeVisible();
  await expect(page.getByTestId("subcontractor-table")).toBeVisible();
  await expect(page.getByTestId("site-photo-4")).toBeVisible();
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("12 workers");
  await expect(page.getByTestId("report-field-electrical")).toContainText("Second floor complete");
  await expect(page.getByTestId("report-field-materialDelivery")).toContainText("Drywall delayed 3 days");
  await expect(page.getByTestId("report-field-scheduleRisk")).toContainText("Interior finishing");
  await page.getByTestId("site-note-sample-quiet").click();
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-electrical")).toContainText("Unknown");
  await expect(page.getByTestId("report-field-scheduleRisk")).toContainText("None identified in this note");
  await page.getByTestId("site-note-input").fill("Crane arrived. We have 7 workers on site.");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-additional-notes")).toContainText("Crane arrived.");
  const dl = page.waitForEvent("download");
  await page.getByTestId("report-download").click();
  expect((await dl).suggestedFilename()).toContain("daily-report");
  await page.getByTestId("risk-inspect-R-1").click();
  await expect(page.getByTestId("risk-detail")).toContainText("Supplier notice");
  await page.getByTestId("risk-review-R-1").click();
  await expect(page.getByTestId("kpi-risks")).toContainText("2 awaiting review");
  await page.getByTestId("followup-assign").click();
  await page.getByTestId("task-approve-T-3").click();
  await expect(page.getByTestId("task-T-3")).toContainText("Assigned (demo)");
  expect(await noOverflow(page)).toBe(true);
  expect(errors).toEqual([]);
});

test("Docs: analyze, source highlight, Q&A, notice, upload", async ({ page }) => {
  const errors = track(page);
  await page.goto(DOC);
  await expect(page.getByTestId("kpi-completion")).toContainText("180 days");
  await expect(page.getByTestId("kpi-damages")).toContainText("$2,500/day");
  await expect(page.getByTestId("legal-disclaimer")).toBeVisible();
  await expect(page.getByTestId("finding-F-LD")).toHaveCount(0);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("finding-F-LD")).toBeVisible();
  await expect(page.getByTestId("finding-F-COMPLETION")).toContainText("July 3, 2027");
  await page.getByTestId("finding-source-F-LD").click();
  await expect(page.getByTestId("clause-8-2")).toHaveAttribute("aria-current", "true");
  await expect(page.getByTestId("clause-8-2")).toBeFocused();
  await expect(page.getByTestId("risk-register")).toContainText("F-LD".length ? "$2,500" : "");
  await expect(page.getByTestId("missing-facts")).toContainText("Exhibit C");
  await expect(page.getByTestId("obligation-completion")).toContainText("Jul 3, 2027");
  await page.getByTestId("qa-suggestion-1").click();
  await expect(page.getByTestId("qa-answer")).toContainText("July 3, 2027");
  await expect(page.getByTestId("qa-citation")).toContainText("§8.1");
  await page.getByTestId("qa-suggestion-7").click();
  await expect(page.getByTestId("qa-answer")).toContainText("Not found in the agreement.");
  await page.getByTestId("notice-draft-button").click();
  await expect(page.getByTestId("notice-draft")).toContainText("§12.1");
  await page.getByTestId("notice-approve").click();
  await expect(page.getByTestId("notice-status")).toContainText("not sent");
  await page.getByTestId("doc-upload").setInputFiles({ name: "x.txt", mimeType: "text/plain", buffer: Buffer.from("SECTION 1 — TEST\n1.1 Liquidated damages of $900 per day may apply.") });
  await expect(page.getByTestId("kpi-damages")).toContainText("$900/day");
  await page.getByTestId("doc-upload").setInputFiles({ name: "x.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
  await expect(page.getByTestId("doc-upload-status")).toContainText("PDF parsing is a future feature");
  expect(await noOverflow(page)).toBe(true);
  expect(errors).toEqual([]);
});

test("Assistant: default call, free text, booking, follow-up", async ({ page }) => {
  const errors = track(page);
  await page.goto(EA);
  await expect(page.getByTestId("kpi-leads")).toContainText("4");
  await expect(page.getByTestId("kpi-calls")).toContainText("8");
  await expect(page.getByTestId("kpi-followups")).toContainText("3");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation requested");
  await page.getByTestId("primary-action").click();
  for (let i = 0; i < 6; i++) await page.getByTestId("call-option-1").click();
  await page.getByTestId("call-option-1").click();
  await expect(page.getByTestId("call-status")).toContainText("Lead L-105 created");
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await expect(page.getByTestId("kpi-calls")).toContainText("9");
  await expect(page.getByTestId("kpi-followups")).toContainText("4");
  await expect(page.getByTestId("lead-field-location")).toContainText("Midtown Manhattan");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation booked (mock)");
  await expect(page.getByTestId("slot-S1")).toContainText("Booked (mock)");
  await expect(page.getByTestId("exec-briefing")).toContainText("6 leads".replace("6", "5"));
  await page.getByTestId("call-history-row-C-009").getByText("View transcript").click();
  await page.getByTestId("followup-approve-FU-4").click();
  await expect(page.getByTestId("kpi-followups")).toContainText("3");
  await page.getByTestId("slot-S4").click();
  await expect(page.getByTestId("booking-status")).toContainText("Booked (mock)");
  // free-text unknown path
  await page.getByTestId("primary-action").click();
  await page.getByTestId("call-input").fill("zzz");
  await page.getByTestId("call-send").click();
  await expect(page.getByTestId("lead-field-scope")).toContainText("Pending");
  await page.getByTestId("call-input").fill("???");
  await page.getByTestId("call-send").click();
  await expect(page.getByTestId("lead-field-scope")).toContainText("Unknown");
  expect(await noOverflow(page)).toBe(true);
  expect(errors).toEqual([]);
});
