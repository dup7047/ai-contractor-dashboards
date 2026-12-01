import { test, expect } from "./helpers";

test("full walkthrough via Next step links reaches 5/5", async ({ page }) => {
  await page.goto("/ai-solutions/business-development");
  await page.getByTestId("opp-approve").click();
  await page.getByTestId("next-step-link").click();
  await expect(page.getByTestId("module-title")).toContainText("Estimate workspace");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toBeVisible();
  await page.getByTestId("next-step-link").click();
  await expect(page.getByTestId("module-title")).toContainText("Contract intelligence");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("finding-F-LD")).toBeVisible();
  await page.getByTestId("next-step-link").click();
  await expect(page.getByTestId("module-title")).toContainText("Project command center");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toBeVisible();
  await page.getByTestId("next-step-link").click();
  await expect(page.getByTestId("module-title")).toContainText("Receptionist workspace");
  await page.getByTestId("primary-action").click();
  for (let i = 0; i < 7; i++) await page.getByTestId("call-option-1").click();
  await expect(page.getByTestId("call-status")).toContainText("Lead L-105 created");
  await page.getByTestId("next-step-link").click();
  await expect(page).toHaveURL(/\/ai-solutions\/?$/);
  await expect(page.getByTestId("hero-command-center")).toBeVisible();
  for (const k of ["discover", "estimate", "contract", "track", "comms"]) {
    await expect(page.getByTestId(`story-step-${k}`)).toContainText("Done");
  }
  await expect(page.getByTestId("story-panel")).toContainText("5/5");
});
