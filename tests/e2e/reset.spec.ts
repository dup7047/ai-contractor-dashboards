import { test, expect } from "./helpers";

test("reset restores every module to seeds", async ({ page }, info) => {
  const reset = async () => {
    await page.getByTestId("reset-demo").click();
    await expect(page.getByTestId("reset-status")).toContainText("Demo reset to initial state");
  };
  // mutate
  await page.goto("/ai-solutions/business-development");
  await page.getByTestId("opp-reject").click();
  await expect(page.getByTestId("kpi-qualified")).toContainText("6");
  await page.goto("/ai-solutions/estimation");
  await page.getByTestId("est-sqft").fill("3000");
  await page.getByTestId("primary-action").click();
  await page.goto("/ai-solutions/project-management");
  await page.getByTestId("primary-action").click();
  await page.goto("/ai-solutions/document-intelligence");
  await page.getByTestId("primary-action").click();
  await page.goto("/ai-solutions/executive-assistant");
  await page.getByTestId("primary-action").click();
  for (let i = 0; i < 7; i++) await page.getByTestId("call-option-1").click();
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await page.getByTestId("project-selector").selectOption("AT-002");
  await reset();
  await expect(page.getByTestId("project-selector")).toHaveValue("AT-001");
  await expect(page.getByTestId("kpi-leads")).toContainText("4");
  await expect(page.getByTestId("kpi-calls")).toContainText("8");
  await page.goto("/ai-solutions/business-development");
  await expect(page.getByTestId("kpi-qualified")).toContainText("7");
  await page.goto("/ai-solutions/estimation");
  await expect(page.getByTestId("kpi-bid")).toContainText("$575,000");
  await expect(page.getByTestId("proposal-preview")).toHaveCount(0);
  await page.goto("/ai-solutions/project-management");
  await expect(page.getByTestId("report-field-workforce")).toHaveCount(0);
  await page.goto("/ai-solutions/document-intelligence");
  await expect(page.getByTestId("finding-F-LD")).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByTestId("story-panel")).toContainText("0/5");
  expect(info.project.name).toBeTruthy();
});
