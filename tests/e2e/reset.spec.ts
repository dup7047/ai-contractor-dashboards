import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";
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

test("reset restores every module to seeds", async ({ page }, info) => {
  const reset = async () => {
    await page.getByTestId("reset-demo").click();
    await expect(page.getByTestId("reset-status")).toContainText("Demo reset to initial state");
  };
  // mutate
  await page.goto("/ai-solutions/business-development");
  await page.getByTestId("opp-reject").click();
  await expect(page.getByTestId("kpi-qualified")).toContainText("3");
  await page.goto("/ai-solutions/estimation");
  await page.getByTestId("est-sqft").fill("3000");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toBeVisible();
  await page.goto("/ai-solutions");
  await expect(page.getByTestId("story-panel")).toContainText("1/5");
  await page.goto("/ai-solutions/project-management");
  await page.getByTestId("primary-action").click();
  await page.goto("/ai-solutions/document-intelligence");
  await page.getByTestId("primary-action").click();
  await page.goto("/ai-solutions/executive-assistant");
  await page.getByTestId("primary-action").click();
  for (let i = 0; i < 7; i++) await page.getByTestId("call-option-1").click();
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await selectProject(page, "AT-002");
  await reset();
  await expect(page.getByTestId("active-project-label")).toContainText("AT-001");
  await expect(page.getByTestId("kpi-leads")).toContainText("4");
  await expect(page.getByTestId("kpi-calls")).toContainText("8");
  await page.goto("/ai-solutions/business-development");
  await expect(page.getByTestId("kpi-qualified")).toContainText("4");
  await page.goto("/ai-solutions/estimation");
  await expect(page.getByTestId("kpi-bid")).toContainText("$575,000");
  await expect(page.getByTestId("proposal-preview")).toHaveCount(0);
  await page.goto("/ai-solutions/project-management");
  await expect(page.getByTestId("report-field-workforce")).toHaveCount(0);
  await page.goto("/ai-solutions/document-intelligence");
  await expect(page.getByTestId("finding-F-LD")).toBeVisible();
  await page.goto("/ai-solutions");
  await expect(page.getByTestId("story-panel")).toContainText("0/5");
  expect(info.project.name).toBeTruthy();
});

test("reset after persisted edits in several modules restores seeds, also after reload", async ({ page }) => {
  // BD: reject an opportunity and filter
  await page.goto("/ai-solutions/business-development");
  await page.getByTestId("bd-sample-query").click();
  await page.getByTestId("bd-filter-clear").click();
  await page.getByTestId("opp-reject").click();
  await expect(page.getByTestId("kpi-qualified")).toContainText("3");
  await page.getByTestId("bd-filter-type").selectOption("residential");
  await expect(page.getByTestId("kpi-discovered")).not.toContainText("15");
  // Estimation: sqft, markup, line override, quote, proposal
  await page.goto("/ai-solutions/estimation");
  await page.getByTestId("est-sqft").fill("3000");
  await page.getByTestId("est-markup").fill("25");
  await page.getByTestId("est-line-materials").fill("100000");
  await page.getByTestId("quote-select-A").click();
  await page.getByTestId("primary-action").click();
  await page.getByTestId("proposal-approve").click();
  await expect(page.getByTestId("kpi-bid")).not.toContainText("$575,000");
  // PM: report, risk review, follow-up task
  await page.goto("/ai-solutions/project-management");
  await page.getByTestId("primary-action").click();
  await page.getByTestId("risk-review-R-1").click();
  await page.getByTestId("followup-assign").click();
  await expect(page.getByTestId("task-T-3")).toBeVisible();
  await expect(page.getByTestId("kpi-risks")).toContainText("2 awaiting review");
  // Docs: analyze, Q&A, notice
  await page.goto("/ai-solutions/document-intelligence");
  await page.getByTestId("primary-action").click();
  await page.getByTestId("qa-suggestion-2").click();
  await page.getByTestId("notice-draft-button").click();
  await expect(page.getByTestId("notice-draft")).toBeVisible();
  // Assistant: follow-up approval
  await page.goto("/ai-solutions/executive-assistant");
  await page.getByTestId("followup-approve-FU-1").click();
  await expect(page.getByTestId("kpi-followups")).toContainText("2");

  // all edits survive a reload before reset
  await page.reload();
  await expect(page.getByTestId("kpi-followups")).toContainText("2");
  await page.goto("/ai-solutions/estimation");
  await expect(page.getByTestId("est-sqft")).toHaveValue("3000");

  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset to initial state");
  await page.reload();

  const checks = async () => {
    await page.goto("/ai-solutions/business-development");
    await expect(page.getByTestId("kpi-qualified")).toContainText("4");
    await expect(page.getByTestId("kpi-discovered")).toContainText("15");
    await expect(page.getByTestId("kpi-pipeline")).toContainText(at001Pipeline);
    await expect(page.getByTestId("bd-filter-type")).toHaveValue("");
    await expect(page.getByTestId("opp-decision-status")).toContainText("Awaiting decision");
    await page.goto("/ai-solutions/estimation");
    await expect(page.getByTestId("kpi-cost")).toContainText("$500,000");
    await expect(page.getByTestId("kpi-markup")).toContainText("15%");
    await expect(page.getByTestId("kpi-bid")).toContainText("$575,000");
    await expect(page.getByTestId("est-sqft")).toHaveValue("5000");
    await expect(page.getByTestId("est-line-materials")).toHaveValue("175000");
    // generating would mark the step done (story 0/5 below), so assert it is hidden again
    await expect(page.getByTestId("proposal-preview")).toHaveCount(0);
    await expect(page.getByTestId("quote-select-A")).toHaveAttribute("aria-pressed", "false");
    await page.goto("/ai-solutions/project-management");
    await expect(page.getByTestId("kpi-risks")).toContainText("3 awaiting review");
    await expect(page.getByTestId("report-field-workforce")).toHaveCount(0);
    await expect(page.getByTestId("task-T-3")).toHaveCount(0);
    await page.goto("/ai-solutions/document-intelligence");
    await expect(page.getByTestId("finding-F-LD")).toBeVisible();
    await expect(page.getByTestId("qa-answer")).toHaveCount(0);
    await expect(page.getByTestId("notice-draft")).toHaveCount(0);
    await expect(page.getByTestId("analysis-progress")).toContainText("Analysis complete");
    await page.goto("/ai-solutions/executive-assistant");
    await expect(page.getByTestId("kpi-leads")).toContainText("4");
    await expect(page.getByTestId("kpi-calls")).toContainText("8");
    await expect(page.getByTestId("kpi-followups")).toContainText("3");
    await expect(page.getByTestId("followup-FU-1")).toContainText("Draft, awaiting approval");
    await page.goto("/ai-solutions");
    await expect(page.getByTestId("story-panel")).toContainText("0/5");
  };
  await checks();
  // and it stays reset after another reload
  await page.reload();
  await checks();
});
