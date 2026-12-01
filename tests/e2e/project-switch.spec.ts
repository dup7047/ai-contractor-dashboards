import { test, expect } from "./helpers";
import { selectProject, waitHydrated } from "./selectProject";

const EST = "/ai-solutions/estimation";
const PM = "/ai-solutions/project-management";
const DOCS = "/ai-solutions/document-intelligence";
const ASSIST = "/ai-solutions/executive-assistant";

test("Estimation: AT-001 -> AT-002 -> AT-003 changes KPIs, quotes and findings", async ({ page }) => {
  await page.goto(EST);
  await expect(page.getByTestId("kpi-bid")).toContainText("$575,000");
  await expect(page.getByTestId("kpi-cost")).toContainText("$500,000");
  await expect(page.getByTestId("panel-findings")).toContainText("Supplier B excludes delivery and stocking");
  await waitHydrated(page);
  await page.screenshot({ path: "/tmp/drop-est-AT-001.png", fullPage: false });

  await selectProject(page, "AT-002");
  await expect(page.getByTestId("kpi-bid")).toContainText("$624,456");
  await expect(page.getByTestId("kpi-cost")).toContainText("$529,200");
  await expect(page.getByTestId("est-sqft")).toHaveValue("4200");
  await expect(page.getByText("Millwork and finish carpentry package")).toBeVisible();
  await expect(page.getByTestId("panel-findings")).toContainText("Supplier B excludes delivery and hoisting");
  await expect(page.getByTestId("quote-recommendation")).toContainText("Supplier B: $36,900 / 21 days");
  await page.screenshot({ path: "/tmp/drop-est-AT-002.png", fullPage: false });

  await selectProject(page, "AT-003");
  await expect(page.getByTestId("kpi-bid")).toContainText("$345,000");
  await expect(page.getByTestId("est-sqft")).toHaveValue("3000");
  await expect(page.getByText("Showroom flooring package")).toBeVisible();
  await expect(page.getByTestId("panel-findings")).toContainText("Supplier B excludes subfloor leveling");
  await expect(page.getByTestId("quote-recommendation")).toContainText("Supplier C: $21,300 / 4 days");
  await selectProject(page, "AT-001");
  await expect(page.getByTestId("kpi-bid")).toContainText("$575,000");
});

test("Project management: report, tasks, subs, risks and schedule follow the project", async ({ page }) => {
  await page.goto(PM);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("12 workers");
  await expect(page.getByTestId("progress-demolition")).toBeVisible();
  await expect(page.getByTestId("risk-item-R-1")).toBeVisible();
  await waitHydrated(page);
  await page.screenshot({ path: "/tmp/drop-pm-AT-001.png" });

  await selectProject(page, "AT-002");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("14 workers");
  await expect(page.getByTestId("task-T-1")).toContainText("Book Brooklyn framing inspection for Dec 7");
  await expect(page.getByTestId("subcontractor-table")).toContainText("Redhook Framing Crew");
  await expect(page.getByTestId("risk-item-R-4")).toContainText("Window delivery delayed 2 days");
  await expect(page.getByTestId("kpi-risks")).toContainText("4 awaiting review");
  await expect(page.getByTestId("panel-workspace")).toContainText("Structural framing");
  await expect(page.locator("#schedule")).toContainText("Structural framing");
  await page.screenshot({ path: "/tmp/drop-pm-AT-002.png" });

  await selectProject(page, "AT-003");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("8 workers");
  await expect(page.getByTestId("task-T-1")).toContainText("Confirm flooring crew access for Dec 9");
  await expect(page.getByTestId("subcontractor-table")).toContainText("Queensboro Flooring");
  await expect(page.getByTestId("risk-item-R-5")).toBeVisible();
  await expect(page.locator("#schedule")).toContainText("Flooring install");
  await expect(page.locator("#schedule").getByText(/delayed \d/i)).toHaveCount(0);
});

test("Documents: agreement, KPIs and analysis state are per project", async ({ page }) => {
  await page.goto(DOCS);
  await expect(page.getByTestId("kpi-completion")).toContainText("180 days");
  await expect(page.getByTestId("kpi-damages")).toContainText("$2,500/day");
  await expect(page.getByTestId("kpi-notice")).toContainText("5-day notice");
  await expect(page.getByTestId("docs-project-note")).toHaveText("Agreement on file for AT-001");

  await selectProject(page, "AT-002");
  await expect(page.getByTestId("kpi-completion")).toContainText("150 days");
  await expect(page.getByTestId("kpi-damages")).toContainText("$1,500/day");
  await expect(page.getByTestId("kpi-notice")).toContainText("7-day notice");
  await expect(page.getByText("Brownstone_Renovation_Agreement.pdf").first()).toBeVisible();
  await expect(page.getByTestId("docs-project-note")).toHaveText("Agreement on file for AT-002");
  // analysing AT-002 must not mark AT-001 analysed
  await page.getByTestId("primary-action").click();

  await selectProject(page, "AT-003");
  await expect(page.getByTestId("kpi-completion")).toContainText("90 days");
  await expect(page.getByTestId("kpi-damages")).toContainText("$1,000/day");
  await expect(page.getByTestId("kpi-notice")).toContainText("3-day notice");
  await expect(page.getByText("Showroom_Refresh_Agreement.pdf").first()).toBeVisible();
  await page.goto("/ai-solutions");
  await expect(page.getByTestId("story-panel")).toContainText("0/5");
});

test("Assistant: briefing follows the active project", async ({ page }) => {
  await page.goto(ASSIST);
  await expect(page.getByTestId("briefing-bid")).toContainText("$575,000");
  await expect(page.getByTestId("briefing-risks")).toContainText("3 project risks awaiting review: drywall delay on AT-001");
  await selectProject(page, "AT-002");
  await expect(page.getByTestId("briefing-bid")).toContainText("AT-002 bid is $624,456");
  await expect(page.getByTestId("briefing-risks")).toContainText("window delay on AT-002");
  await selectProject(page, "AT-003");
  await expect(page.getByTestId("briefing-bid")).toContainText("AT-003 bid is $345,000");
  await expect(page.getByTestId("briefing-risks")).toContainText("flooring window on AT-003");
});

test("selection persists across routes and reload; Reset returns AT-001", async ({ page }) => {
  await page.goto(EST);
  await selectProject(page, "AT-002");
  await page.goto(DOCS);
  await expect(page.getByTestId("kpi-completion")).toContainText("150 days");
  await page.reload();
  await expect(page.getByTestId("active-project-label")).toContainText("AT-002");
  await expect(page.getByTestId("kpi-completion")).toContainText("150 days");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("active-project-label")).toContainText("AT-001");
  await expect(page.getByTestId("kpi-completion")).toContainText("180 days");
});

test("selector is disabled with a visible note on firm-wide pages and keeps the value", async ({ page }) => {
  await page.goto(EST);
  await selectProject(page, "AT-003");
  await page.goto("/ai-solutions/business-development");
  await expect(page.getByTestId("project-selector")).toBeDisabled();
  await expect(page.getByTestId("project-selector-note")).toBeVisible();
  await expect(page.getByTestId("project-selector-note")).toContainText("Pipeline is firm-wide");
  await expect(page.getByTestId("active-project-label")).toContainText("AT-003");
  for (const path of ["/roi-calculator", "/status"]) {
    await page.goto(path);
    await expect(page.getByTestId("project-selector")).toHaveCount(0);
  }
  await page.goto(PM);
  await expect(page.getByTestId("project-selector")).toBeEnabled();
  await expect(page.getByTestId("active-project-label")).toContainText("AT-003");
  await expect(page.getByTestId("project-selector-note")).toHaveCount(0);
});

test("selector is keyboard operable", async ({ page }) => {
  await page.goto(EST);
  const trigger = page.getByTestId("project-selector");
  await waitHydrated(page);
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  await expect(page.getByRole("option")).toHaveCount(3);
  await expect(page.getByRole("option", { name: /AT-001/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: /AT-002/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("active-project-label")).toContainText("AT-002");
  await expect(trigger).toBeFocused();
});

test("selector proof screenshots", async ({ page }, info) => {
  const size = info.project.name === "mobile" ? "390" : "1440";
  await page.goto(EST);
  await waitHydrated(page);
  await page.screenshot({ path: `/tmp/drop-selector-${size}-closed.png`, clip: { x: 0, y: 0, width: info.project.name === "mobile" ? 390 : 1440, height: info.project.name === "mobile" ? 420 : 360 } });
  await page.getByTestId("project-selector").click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.waitForTimeout(400); // let the open animation settle for the proof shot
  await page.screenshot({ path: `/tmp/drop-selector-${size}-open.png`, clip: { x: 0, y: 0, width: info.project.name === "mobile" ? 390 : 1440, height: info.project.name === "mobile" ? 700 : 560 } });
});

test("long agreement file names do not overflow Documents on any project", async ({ page }) => {
  await page.goto(DOCS);
  for (const id of ["AT-002", "AT-003", "AT-001"]) {
    await selectProject(page, id);
    await expect(page.getByTestId("docs-project-note")).toHaveText(`Agreement on file for ${id}`);
  }
  await selectProject(page, "AT-002"); // helpers.ts checks horizontal overflow at test end
});
