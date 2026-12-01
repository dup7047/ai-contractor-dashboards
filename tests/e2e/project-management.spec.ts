import { test, expect } from "./helpers";

const PM = "/ai-solutions/project-management";

test("PM: KPIs, report, unknowns, risks, tasks", async ({ page }) => {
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
});

