import { test, expect, ROUTES } from "./helpers";
import { opportunities } from "../../src/data/opportunities";
import { leadsByProject } from "../../src/data/leads";
import { summarizeOpportunities } from "../../src/lib/opportunities";
import { formatCompactCurrency } from "../../src/lib/format";
import { fromLead } from "../../src/lib/inboundOpportunity";

const at001Pipeline = formatCompactCurrency(
  summarizeOpportunities(
    [...opportunities.filter((o) => o.linkedProjectId === "AT-001"), ...leadsByProject["AT-001"].map((l) => fromLead(l, "AT-001"))],
    {},
  ).pipeline,
);

const FORBIDDEN = [
  /Not analyzed yet/i,
  /No analysis yet/i,
  /Run the analysis to build/i,
  /Select [“"]Analyze agreement[”"]/i,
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
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toBeVisible();
  await page.goto("/ai-solutions/executive-assistant");
  await expect(page.getByTestId("panel-findings")).not.toBeEmpty();
  await expect(page.getByTestId("live-transcript").or(page.getByText(/Sample past call C-001/))).toBeVisible();
  await page.goto("/ai-solutions/business-development");
  await expect(page.getByTestId("kpi-qualified")).toContainText("4 qualified");
  await expect(page.getByTestId("kpi-discovered")).toContainText("15 discovered");
  await expect(page.getByTestId("kpi-pipeline")).toContainText(`${at001Pipeline} pipeline`);
});
