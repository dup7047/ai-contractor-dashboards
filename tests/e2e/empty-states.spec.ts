import { test, expect, ROUTES } from "./helpers";

const FORBIDDEN = [
  /Not analyzed yet/i,
  /No analysis yet/i,
  /Run the analysis to build/i,
  /Select [“"]Analyze agreement[”"]/i,
  /Use [“"]Generate (daily|construction) report[”"]/i,
  /Start a simulated call to see the live transcript/i,
  /run .+ first/i,
];

test("no empty states on first load of any route", async ({ page }) => {
  for (const r of ROUTES) {
    await page.goto(r.path);
    const body = await page.locator("body").innerText();
    for (const re of FORBIDDEN) {
      expect(body, `${r.path} must not show ${re}`).not.toMatch(re);
    }
  }
  await page.goto("/ai-solutions/document-intelligence");
  await expect(page.getByTestId("analysis-progress")).toContainText("Analysis complete");
  await expect(page.getByTestId("finding-F-LD")).toBeVisible();
  await expect(page.getByTestId("risk-register")).toBeVisible();
  await expect(page.getByTestId("docs-project-note")).toHaveText("Agreement on file for AT-001");
  await expect(page.getByTestId("obligation-calendar")).toBeVisible();
  await page.goto("/ai-solutions/estimation");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toBeVisible();
  await expect(page.getByTestId("panel-workspace")).toContainText("Materials");
  await expect(page.getByTestId("panel-workspace")).toContainText("$175,000");
  await page.goto("/ai-solutions/project-management");
  await expect(page.getByTestId("report-field-workforce")).toBeVisible();
  await page.goto("/ai-solutions/executive-assistant");
  await expect(page.getByTestId("panel-findings")).not.toBeEmpty();
  await expect(page.getByTestId("live-transcript").or(page.getByText(/Sample past call C-001/))).toBeVisible();
  await page.goto("/ai-solutions/business-development");
  await expect(page.getByTestId("kpi-qualified")).toContainText("7 qualified");
  await expect(page.getByTestId("kpi-discovered")).toContainText("28 discovered");
  await expect(page.getByTestId("kpi-pipeline")).toContainText("$12.4M pipeline");
});
