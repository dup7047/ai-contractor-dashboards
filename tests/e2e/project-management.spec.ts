import { readFile } from "node:fs/promises";
import { test, expect } from "./helpers";

const PM = "/ai-solutions/project-management";
const REC = "Contact drywall supplier to confirm revised delivery date and evaluate schedule impact.";
test("PM: KPIs, progress, schedule, subcontractors, photos", async ({ page }) => {
  await page.goto(PM);
  await expect(page.getByTestId("kpi-active-jobs")).toContainText("8");
  await expect(page.getByTestId("kpi-risks")).toContainText("3 awaiting review");
  await expect(page.getByTestId("kpi-deadlines")).toContainText("12");
  await expect(page.getByTestId("progress-demolition")).toContainText("Complete");
  await expect(page.getByTestId("progress-electrical")).toContainText("Floor 2 complete");
  await expect(page.getByTestId("progress-plumbing")).toContainText("80%");
  await expect(page.getByTestId("progress-drywall")).toContainText("Delayed 3 days");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("12 workers");
  // portfolio
  const rows = page.getByTestId("portfolio-table").locator("tbody tr");
  await expect(rows).toHaveCount(8);
  await expect(page.getByTestId("portfolio-table")).toContainText("AT-008");
  // schedule: chart + list toggle
  await expect(page.getByTestId("gantt")).toBeVisible();
  await expect(page.getByTestId("gantt-bar-drywall")).toBeVisible();
  await expect(page.getByTestId("gantt-bar-drywall")).toHaveAttribute("aria-label", /delayed 3 days/);
  await expect(page.getByTestId("gantt-bar-finishing")).toBeVisible();
  await page.getByTestId("gantt-list-toggle").click();
  const list = page.getByRole("table", { name: "Schedule tasks" });
  await expect(list).toBeVisible();
  await expect(list).toContainText("Drywall");
  await expect(list).toContainText("Interior finishing");
  await expect(page.getByTestId("gantt")).toHaveCount(0);
  await page.getByTestId("gantt-list-toggle").click();
  await expect(page.getByTestId("gantt")).toBeVisible();
  // subcontractors and photos
  const subs = page.getByTestId("subcontractor-table");
  await expect(subs).toBeVisible();
  await expect(subs).toContainText("Cornerstone Drywall (fictional)");
  await expect(subs).toContainText("Waiting on delivery");
  await expect(subs.locator("tbody tr")).toHaveCount(6);
  for (let i = 1; i <= 4; i++) await expect(page.getByTestId(`site-photo-${i}`)).toBeVisible();
  await expect(page.getByTestId("site-photo-4")).toContainText("Drywall staging area awaiting delivery");
  await expect(page.getByTestId("site-photo-1")).toContainText("Floor 2 demolition complete");
});

test("PM: default note produces the report, recommended action, download and print", async ({ page }) => {
  await page.goto(PM);
  await expect(page.getByTestId("site-note-input")).toHaveValue(/12 workers on site/);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-download")).toBeVisible();
  await expect(page.getByTestId("report-field-workforce")).toContainText("12 workers");
  await expect(page.getByTestId("report-field-electrical")).toContainText("50% complete");
  await expect(page.getByTestId("report-field-plumbing")).toContainText("80% complete");
  await expect(page.getByTestId("report-field-materialDelivery")).toContainText("Drywall delayed 3 days");
  await expect(page.getByTestId("report-field-scheduleRisk")).toContainText("Interior finishing");
  await expect(page.getByTestId("report-field-recommendedAction")).toContainText(REC);
  await expect(page.getByTestId("report-additional-notes")).toContainText("Every sentence in the note was mapped");
  await expect(page.getByTestId("panel-findings")).toContainText(REC);
  await expect(page.getByTestId("report-print")).toBeVisible();
  // download content mirrors the report
  const dlp = page.waitForEvent("download");
  await page.getByTestId("report-download").click();
  const dl = await dlp;
  expect(dl.suggestedFilename()).toMatch(/daily-report.*\.txt$/);
  const text = await readFile((await dl.path())!, "utf8");
  expect(text).toContain("Workforce: 12 workers");
  expect(text).toContain("Material delivery: Drywall delayed 3 days");
  expect(text).toContain(REC);
  // print invokes window.print
  await page.evaluate(() => {
    (window as unknown as { __printed: number }).__printed = 0;
    window.print = () => { (window as unknown as { __printed: number }).__printed++; };
  });
  await page.getByTestId("report-print").click();
  expect(await page.evaluate(() => (window as unknown as { __printed: number }).__printed)).toBe(1);
  // report survives reload (persisted state)
  await page.reload();
  await expect(page.getByTestId("report-field-workforce")).toContainText("12 workers");
});

test("PM: quiet note and custom note with missing fields show Unknown and keep input facts", async ({ page }) => {
  await page.goto(PM);
  await page.getByTestId("site-note-sample-quiet").click();
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("4 workers");
  await expect(page.getByTestId("report-field-plumbing")).toContainText("80% complete");
  await expect(page.getByTestId("report-field-electrical")).toContainText("50% complete");
  await expect(page.getByTestId("report-field-materialDelivery")).toContainText("No deliveries");
  await expect(page.getByTestId("report-field-scheduleRisk")).toContainText("None identified in this note");
  await expect(page.getByTestId("report-field-recommendedAction")).toContainText("Unknown");

  const note = "Crane arrived at 7am. We have 7 workers on site. The elevator inspector signed the permit card.";
  await page.getByTestId("site-note-input").fill(note);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("7 workers");
  await expect(page.getByTestId("report-field-electrical")).toContainText("50% complete");
  await expect(page.getByTestId("report-field-plumbing")).toContainText("80% complete");
  for (const k of ["materialDelivery", "scheduleRisk", "recommendedAction"] as const) {
    await expect(page.getByTestId(`report-field-${k}`)).toContainText("Unknown");
  }
  const extra = page.getByTestId("report-additional-notes");
  await expect(extra).toContainText("Crane arrived at 7am.");
  await expect(extra).toContainText("The elevator inspector signed the permit card.");
  await expect(extra).not.toContainText("7 workers");

  // nothing recognizable: every field Unknown, whole text preserved
  await page.getByTestId("site-note-input").fill("Rain stopped work after lunch.");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("Unknown");
  await expect(page.getByTestId("report-field-electrical")).toContainText("50% complete");
  await expect(page.getByTestId("report-field-plumbing")).toContainText("80% complete");
  for (const k of ["materialDelivery", "scheduleRisk", "recommendedAction"] as const) {
    await expect(page.getByTestId(`report-field-${k}`)).toContainText("Unknown");
  }
  await expect(page.getByTestId("report-additional-notes")).toContainText("Rain stopped work after lunch.");
});

test("PM: inspect and review risks, KPI updates, nothing auto-resolved", async ({ page }) => {
  await page.goto(PM);
  await expect(page.getByTestId("risk-detail")).toContainText("Select “Inspect”");
  for (const id of ["R-1", "R-2", "R-3"]) await expect(page.getByTestId(`risk-item-${id}`)).toContainText("Needs review");
  await page.getByTestId("risk-inspect-R-2").click();
  await expect(page.getByTestId("risk-detail")).toContainText("HVAC submittal pending");
  await expect(page.getByTestId("risk-detail")).toContainText("Evidence");
  await expect(page.getByTestId("risk-detail")).toContainText("Mechanical rough-in");
  await expect(page.getByTestId("risk-detail")).toContainText("Request engineer review status");
  await page.getByTestId("risk-inspect-R-1").click();
  await expect(page.getByTestId("risk-detail")).toContainText("Supplier notice");
  await expect(page.getByTestId("risk-detail")).toContainText("Interior finishing");
  // inspecting does not resolve anything
  await expect(page.getByTestId("kpi-risks")).toContainText("3 awaiting review");
  await page.getByTestId("risk-review-R-1").click();
  await expect(page.getByTestId("risk-item-R-1")).toContainText("Reviewed");
  await expect(page.getByTestId("risk-review-R-1")).toBeDisabled();
  await expect(page.getByTestId("kpi-risks")).toContainText("2 awaiting review");
  await expect(page.getByTestId("risk-item-R-2")).toContainText("Needs review");
  await page.getByTestId("risk-review-R-3").click();
  await page.getByTestId("risk-review-R-2").click();
  await expect(page.getByTestId("kpi-risks")).toContainText("0 awaiting review");
  await page.reload();
  await expect(page.getByTestId("kpi-risks")).toContainText("0 awaiting review");
});

test("PM: assigning a draft follow-up adds it to the task queue until approved", async ({ page }) => {
  await page.goto(PM);
  const queue = page.getByTestId("task-queue");
  await expect(queue).toContainText("Confirm elevator reservation for Dec 4");
  await expect(queue).toContainText("Collect electrical inspection checklist");
  await expect(page.getByTestId("task-T-3")).toHaveCount(0);
  // from the generated report's recommended action, to a chosen assignee
  await page.getByTestId("primary-action").click();
  await page.getByTestId("followup-assignee").selectOption("Cornerstone Drywall (fictional)");
  await page.getByTestId("followup-assign").click();
  const t3 = page.getByTestId("task-T-3");
  await expect(t3).toContainText(REC);
  await expect(t3).toContainText("Cornerstone Drywall (fictional)");
  await expect(t3).toContainText("Dec 3, 2026");
  await expect(t3).toContainText("Draft, awaiting approval");
  // a second identical assignment is deduped (7c84769), not a second draft
  await page.getByTestId("followup-assign").click();
  await expect(page.getByTestId("task-T-4")).toHaveCount(0);
  await page.getByTestId("task-approve-T-3").click();
  await expect(t3).toContainText("Assigned (demo)");
  await expect(page.getByTestId("task-approve-T-3")).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("task-T-3")).toContainText("Assigned (demo)");
});

test("PM: follow-up on first load uses the pre-populated report action", async ({ page }) => {
  await page.goto(PM);
  await page.getByTestId("primary-action").click();
  await page.getByTestId("followup-assign").click();
  await expect(page.getByTestId("task-T-3")).toContainText(REC);
  await expect(page.getByTestId("task-T-3")).toContainText("Project manager");
});
